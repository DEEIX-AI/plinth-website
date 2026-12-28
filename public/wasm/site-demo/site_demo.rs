//! Plinth website workspaces, built against the tagged desktop sources.
//! The browser and the capture scripts pass the same example IDs.
use plinth_backend::vfs;

type File = (&'static str, &'static str);

macro_rules! files {
    ($lang:literal, $($name:literal),+ $(,)?) => {
        &[$(($name, include_str!(concat!("examples/", $lang, "/", $name)))),+]
    };
}

const EN: &[File] = files!(
    "en",
    "01 Studio A.md",
    "02 Sweep data.csv",
    "03 Export review.md",
    "04 Worker config.json",
    "05 Interviews.md",
    "06 Research brief.md",
    "07 Weekly meeting.md",
    "08 Monthly review.md",
    "09 Store data.csv",
    "10 Saved article.md",
    "11 Project index.md",
);
const ZH: &[File] = files!(
    "zh",
    "01 监听室复测.md",
    "02 频响测量.csv",
    "03 导出复盘.md",
    "04 任务配置.json",
    "05 访谈原话.md",
    "06 研究简报.md",
    "07 周会纪要.md",
    "08 经营简报.md",
    "09 门店明细.csv",
    "10 博客剪藏.md",
    "11 项目索引.md",
);
const JOURNAL_EN: &[File] = files!(
    "en",
    "First gondola.md",
    "At the lake.md",
    "Cabin lights.md",
    "Route plan.csv",
);
const JOURNAL_ZH: &[File] = files!(
    "zh",
    "第一班缆车.md",
    "湖边来信.md",
    "山屋的灯.md",
    "路线清单.csv",
);

// Generate all 800 searchable notes in memory. For example, 0142 tests Find in a CJK table.
fn seed_checks(root: &str, zh: bool) {
    let (topics, actions, conditions) = if zh {
        (
            [
                "长文编辑",
                "表格",
                "段落引用",
                "项目导航",
                "图文混排",
                "代码块",
                "公式",
                "列表",
            ],
            [
                "撤销",
                "重做",
                "复制",
                "粘贴",
                "查找",
                "替换",
                "切换源码",
                "切换标签页",
                "拆分窗格",
                "保存再打开",
            ],
            [
                "窄窗口",
                "中英混排",
                "深色主题",
                "中文输入法",
                "放大字号",
                "多行选择",
                "文档末尾",
                "段落开头",
                "嵌套列表",
                "外接键盘",
            ],
        )
    } else {
        (
            [
                "Long notes",
                "Tables",
                "Quotes",
                "Navigation",
                "Images",
                "Code blocks",
                "Equations",
                "Lists",
            ],
            [
                "Undo",
                "Redo",
                "Copy",
                "Paste",
                "Find",
                "Replace",
                "Source view",
                "Switch tabs",
                "Split pane",
                "Save and reopen",
            ],
            [
                "Narrow window",
                "CJK text",
                "Dark theme",
                "IME input",
                "Large type",
                "Multiline selection",
                "End of file",
                "Line start",
                "Nested list",
                "External keyboard",
            ],
        )
    };
    let mut number = 0;
    for topic in topics {
        for action in actions {
            for condition in conditions {
                number += 1;
                let title = format!("{number:04} {topic} · {action} · {condition}");
                let body = if zh {
                    format!(
                        "# {title}\n\n## 复测步骤\n\n1. 打开「{topic}」样本，记录修改前的内容和光标位置。\n2. 测试条件为「{condition}」。执行「{action}」。\n3. 对照操作前后的正文、选区、滚动位置和源文件。\n\n## 验收记录\n\n- [ ] 附上复测前后的截图。\n- [ ] 标注环境及结果，回到 [项目索引](<../11 项目索引.md>)。\n"
                    )
                } else {
                    format!(
                        "# {title}\n\n## Steps to reproduce\n\n1. Open the {topic} sample. Record the content and cursor position.\n2. Test condition — {condition}. Action — {action}.\n3. Compare the text, selection, viewport and source file.\n\n## Review\n\n- [ ] Attach before and after captures.\n- [ ] Log the environment and result in the [project index](<../11 Project index.md>).\n"
                    )
                };
                vfs::seed_file(format!("{root}/{topic}/{title}.md"), body);
            }
        }
    }
}

/// Rebuild the temporary workspace and return its root and the requested initial file.
pub fn seed(locale: &str, example: &str) -> (&'static str, String) {
    let zh = locale.starts_with("zh");
    let (root, notes, journal, diary, long_name) = if zh {
        (
            "/项目笔记",
            ZH,
            JOURNAL_ZH,
            "小隙的旅行箱",
            "12 交付复盘合订本.md",
        )
    } else {
        (
            "/Field notes",
            EN,
            JOURNAL_EN,
            "Xi’s suitcase",
            "12 Handoff dossier.md",
        )
    };
    vfs::reset();
    for &(name, text) in notes {
        vfs::seed_file(format!("{root}/{name}"), text);
    }
    for &(name, text) in journal {
        vfs::seed_file(format!("{root}/{diary}/{name}"), text);
    }
    for (name, bytes) in [
        (
            "alpine",
            include_bytes!("examples/shared/alpine.webp").as_slice(),
        ),
        (
            "lake",
            include_bytes!("examples/shared/lake.webp").as_slice(),
        ),
        (
            "night",
            include_bytes!("examples/shared/night.webp").as_slice(),
        ),
    ] {
        vfs::seed_file(format!("{root}/{diary}/.assets/{name}.webp"), bytes);
    }
    seed_checks(root, zh);
    let mut dossier = String::new();
    for number in [3, 5, 6, 10, 7, 8, 1] {
        let text = notes[number - 1].1;
        // The saved article has its own front matter, which only belongs at the
        // start of a standalone note, never halfway through the long document.
        let body = text
            .strip_prefix("---\n")
            .and_then(|s| s.split_once("\n---\n"))
            .map_or(text, |(_, body)| body);
        dossier.push_str(body);
        dossier.push_str("\n---\n\n");
    }
    vfs::seed_file(format!("{root}/{long_name}"), dossier);
    let file = match example {
        "journal" => return (root, format!("{root}/{diary}/{}", journal[0].0)),
        "studio" => notes[0].0,
        "engineering" => notes[2].0,
        "config" => notes[3].0,
        "research" => notes[4].0,
        "meeting" => notes[6].0,
        "report" => notes[7].0,
        "clip" => notes[9].0,
        "scroll" => long_name,
        _ => notes[10].0,
    };
    (root, format!("{root}/{file}"))
}
