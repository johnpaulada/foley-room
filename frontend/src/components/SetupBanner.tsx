interface Props {
  message: string;
  onDismiss: () => void;
}

export function SetupBanner({ message, onDismiss }: Props) {
  return (
    <div role="alert">
      <span>{message}</span>
      <button onClick={onDismiss}>Dismiss</button>
    </div>
  );
}
