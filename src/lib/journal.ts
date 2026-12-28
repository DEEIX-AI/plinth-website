// Open the first entry through Plinth's own file picker so the folder is
// expanded and the same entry is selected in the recording and the live editor.
type JournalEditor = {
  key_down(
    key: string,
    code: string,
    text: string,
    shift: boolean,
    ctrl: boolean,
    alt: boolean,
    meta: boolean,
    repeat: boolean,
  ): void;
  ime_commit(text: string): void;
};

export function openJournal(app: JournalEditor, zh: boolean) {
  app.key_down("p", "KeyP", "", false, true, false, false, false);
  app.ime_commit(zh ? "缆车" : "gondola");
  app.key_down("Enter", "Enter", "", false, false, false, false, false);
}
