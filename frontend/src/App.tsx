import { useEffect, useState } from "react";
import { PromptForm } from "./components/PromptForm";
import { ClipLibrary } from "./components/ClipLibrary";
import { SetupBanner } from "./components/SetupBanner";
import { listClips, generate, deleteClip } from "./api";
import type { Clip, GenerateParams } from "./types";

export default function App() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listClips()
      .then(setClips)
      .catch((e) => setError(e.message));
  }, []);

  async function handleGenerate(params: GenerateParams) {
    setBusy(true);
    setError(null);
    try {
      const created = await generate(params);
      setClips((prev) => [...created, ...prev]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteClip(id);
      setClips((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          <span className="app__dot" aria-hidden="true" />
          <span className="app__title-mark">Foley Room</span>
        </h1>
        <p className="app__tagline">
          Describe a sound and generate it. Shape the take, audition the result,
          and build up a library of foley.
        </p>
      </header>
      <main className="app__body">
        {error && (
          <SetupBanner message={error} onDismiss={() => setError(null)} />
        )}
        <PromptForm onGenerate={handleGenerate} busy={busy} />
        <ClipLibrary clips={clips} onDelete={handleDelete} />
      </main>
    </div>
  );
}
