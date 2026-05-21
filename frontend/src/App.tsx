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
    <main>
      <h1>Foley Room</h1>
      {error && <SetupBanner message={error} onDismiss={() => setError(null)} />}
      <PromptForm onGenerate={handleGenerate} busy={busy} />
      <ClipLibrary clips={clips} onDelete={handleDelete} />
    </main>
  );
}
