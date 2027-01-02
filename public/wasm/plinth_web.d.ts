/* tslint:disable */
/* eslint-disable */

/**
 * 面向浏览器的 Plinth 离屏应用句柄。
 */
export class PlinthWasm {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 在 `base_toml` 上应用增量 JSON 补丁并立即预览，返回完整状态 JSON。
     *
     * # Errors
     *
     * 当补丁或结果主题非法时返回错误消息。
     */
    apply_theme_patch(base_toml: string, dark: boolean, patch_json: string): string;
    /**
     * 解析完整 `theme.toml` 并立即应用预览，返回完整状态 JSON。
     *
     * # Errors
     *
     * 当 TOML 不符合 `theme-v2` 规范时返回错误消息。
     */
    apply_theme_toml(toml: string, dark: boolean): string;
    /**
     * 关闭设置浮层。
     */
    close_settings(): void;
    /**
     * 返回当前光标对应的 CSS 名称。
     */
    cursor_css(): string;
    /**
     * 转发输入法提交文字。
     */
    ime_commit(text: string): void;
    /**
     * 转发输入法组字预览文字。
     */
    ime_preedit(text: string): void;
    /**
     * 返回给定逻辑坐标处的界面元素区域矩形与关联主题 Token 列表 JSON。
     */
    inspect_tokens_at(x: number, y: number): string;
    /**
     * 转发键盘按下事件。
     */
    key_down(key: string, code: string, text: string, shift: boolean, ctrl: boolean, alt: boolean, meta: boolean, repeat: boolean): void;
    /**
     * 载入指定内置主题及明暗变体并立即预览，返回完整状态 JSON。
     *
     * # Errors
     *
     * 当内置主题解析或校验失败时返回错误消息。
     */
    load_builtin_theme(id: string, dark: boolean): string;
    /**
     * 使用前端传入的文件列表重置内存工作区并打开指定初始文件，同时保留当前预览主题。
     *
     * # Errors
     *
     * 当 `files_json` 结构非法或视图模式未知时返回错误消息。
     */
    load_custom_workspace(locale: string, root: string, files_json: string, initial_path: string, initial_mode: string): void;
    /**
     * 返回是否需要立刻重绘。
     */
    needs_redraw(): boolean;
    /**
     * 初始化内存示例工作区并创建指定尺寸、缩放倍率、明暗主题与语言版本的 Plinth 实例。
     *
     * # Errors
     *
     * 离屏渲染器初始化失败时返回错误消息。
     */
    constructor(width: number, height: number, scale: number, dark: boolean, locale: string, example?: string | null);
    /**
     * 切换预览区展示的文档场景。
     *
     * # Errors
     *
     * 未知场景时返回错误消息。
     */
    open_preview_scene(scene: string, locale: string): void;
    /**
     * 打开内存工作区中的指定文件并可选设置 Markdown 视图模式。
     *
     * # Errors
     *
     * 当视图模式未知时返回错误消息。
     */
    open_workspace_file(path: string, mode: string): void;
    /**
     * 渲染当前帧并返回 RGBA8 像素数组，供 HTML5 Canvas `ImageData` 直接呈现。
     */
    paint_rgba(): Uint8Array;
    /**
     * 注入剪贴板文本并执行粘贴。
     */
    paste_text(text: string): void;
    /**
     * 返回当前物理像素高度。
     */
    pixel_height(): number;
    /**
     * 返回当前物理像素宽度。
     */
    pixel_width(): number;
    /**
     * 转发鼠标按下。
     */
    pointer_down(button: number, x: number, y: number): void;
    /**
     * 通知画布指针离开。
     */
    pointer_leave(): void;
    /**
     * 转发鼠标或触摸指针移动（逻辑像素）。
     */
    pointer_move(x: number, y: number): void;
    /**
     * 转发鼠标松开。
     */
    pointer_up(button: number, x: number, y: number): void;
    /**
     * 强制重新向渲染器应用当前主题字体链并触发重排重绘。
     */
    reload_fonts(): void;
    /**
     * 仅当需要重绘时更新内部 RGBA8 像素缓冲，避免空闲帧和无效悬停拷贝整屏像素。
     */
    render_if_dirty(): boolean;
    /**
     * 调整画布逻辑尺寸与设备像素比。
     */
    resize(width: number, height: number, scale: number): void;
    /**
     * 返回内部 RGBA8 像素缓冲的字节长度。
     */
    rgba_len(): number;
    /**
     * 返回内部 RGBA8 像素缓冲在 Wasm 线性内存中的字节偏移，供 JS 零拷贝构造 `ImageData`。
     */
    rgba_ptr(): number;
    /**
     * 切换深色或浅色外观。
     */
    set_dark(dark: boolean): void;
    /**
     * 切换界面语言并更新内存工作区文本。
     */
    set_locale(locale: string): void;
    /**
     * 基于 OKLCH 多维生成器随机或按锁部分重摇主题并立即预览，返回完整状态 JSON。
     *
     * # Errors
     *
     * 当锁参数非法或结果主题校验失败时返回错误消息。
     */
    shuffle_theme(base_toml: string, dark: boolean, seed: bigint, locks_json: string): string;
    /**
     * 切换界面语言与示例工作区语言，同时保留当前预览主题。
     *
     * # Errors
     *
     * 未知场景时返回错误消息。
     */
    switch_workspace_locale(locale: string, scene: string): void;
    /**
     * 取出待同步至浏览器系统剪贴板的文本。
     */
    take_clipboard(): string | undefined;
    /**
     * 取出待在浏览器新标签页打开的外部 URL。
     */
    take_open_url(): string | undefined;
    /**
     * 推进应用定时状态与动画，返回建议下次唤醒毫秒数（`0` 表示立即重绘，`-1` 表示空闲）。
     */
    tick(): number;
    /**
     * 转发滚轮/触控板滚动增量（物理像素），返回内部是否实际滚动。
     */
    wheel(dx: number, dy: number): boolean;
}

/**
 * 返回全部内置主题元信息的 JSON 数组。
 */
export function builtin_themes_json(): string;

/**
 * 向底层 `plinth-render` 字体系统注册一枚由前端加载的 TTF/OTF 字体字节流。
 *
 * `role` 支持 `"ui"`、`"ui-bold"`、`"ui-italic"`、`"mono"`、`"mono-bold"`、`"mono-italic"`、
 * `"cjk"`、`"math"`。
 *
 * # Errors
 *
 * 当 `role` 未知或字体二进制为空时返回 `JsValue` 错误。
 */
export function register_font(role: string, bytes: Uint8Array | number[]): void;

/**
 * 向底层 `plinth-render` 动态注册一份按字族名引用的 TTF/OTF 字体。
 *
 * # Errors
 *
 * 当字族名为空、字体数据为空或无法解析时返回 `JsValue` 错误。
 */
export function register_font_family(family: string, bytes: Uint8Array | number[], monospace: boolean, serif: boolean, cjk: boolean): void;

/**
 * 返回当前引擎支持的主题颜色控件目录。
 */
export function theme_color_fields_json(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_plinthwasm_free: (a: number, b: number) => void;
    readonly builtin_themes_json: (a: number) => void;
    readonly plinthwasm_apply_theme_patch: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly plinthwasm_apply_theme_toml: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly plinthwasm_close_settings: (a: number) => void;
    readonly plinthwasm_cursor_css: (a: number, b: number) => void;
    readonly plinthwasm_ime_commit: (a: number, b: number, c: number) => void;
    readonly plinthwasm_ime_preedit: (a: number, b: number, c: number) => void;
    readonly plinthwasm_inspect_tokens_at: (a: number, b: number, c: number, d: number) => void;
    readonly plinthwasm_key_down: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number) => void;
    readonly plinthwasm_load_builtin_theme: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly plinthwasm_load_custom_workspace: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number) => void;
    readonly plinthwasm_needs_redraw: (a: number) => number;
    readonly plinthwasm_new: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => void;
    readonly plinthwasm_open_preview_scene: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly plinthwasm_open_workspace_file: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly plinthwasm_paint_rgba: (a: number, b: number) => void;
    readonly plinthwasm_paste_text: (a: number, b: number, c: number) => void;
    readonly plinthwasm_pixel_height: (a: number) => number;
    readonly plinthwasm_pixel_width: (a: number) => number;
    readonly plinthwasm_pointer_down: (a: number, b: number, c: number, d: number) => void;
    readonly plinthwasm_pointer_leave: (a: number) => void;
    readonly plinthwasm_pointer_move: (a: number, b: number, c: number) => void;
    readonly plinthwasm_pointer_up: (a: number, b: number, c: number, d: number) => void;
    readonly plinthwasm_reload_fonts: (a: number) => void;
    readonly plinthwasm_render_if_dirty: (a: number) => number;
    readonly plinthwasm_resize: (a: number, b: number, c: number, d: number) => void;
    readonly plinthwasm_rgba_len: (a: number) => number;
    readonly plinthwasm_rgba_ptr: (a: number) => number;
    readonly plinthwasm_set_dark: (a: number, b: number) => void;
    readonly plinthwasm_set_locale: (a: number, b: number, c: number) => void;
    readonly plinthwasm_shuffle_theme: (a: number, b: number, c: number, d: number, e: number, f: bigint, g: number, h: number) => void;
    readonly plinthwasm_switch_workspace_locale: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly plinthwasm_take_clipboard: (a: number, b: number) => void;
    readonly plinthwasm_take_open_url: (a: number, b: number) => void;
    readonly plinthwasm_tick: (a: number) => number;
    readonly plinthwasm_wheel: (a: number, b: number, c: number) => number;
    readonly register_font: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly register_font_family: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => void;
    readonly theme_color_fields_json: (a: number) => void;
    readonly __wasm_bindgen_func_elem_31748: (a: number, b: number, c: number, d: any) => void;
    readonly __wasm_bindgen_func_elem_14127: (a: number, b: number, c: any) => void;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export4: (a: number) => void;
    readonly __wbindgen_export5: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_export6: (a: number, b: number) => void;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export7: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
