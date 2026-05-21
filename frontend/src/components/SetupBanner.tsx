interface Props {
  message: string;
  onDismiss: () => void;
}

export function SetupBanner({ message, onDismiss }: Props) {
  return (
    <div className="banner" role="alert">
      <span className="banner__message">{message}</span>
      <button className="btn btn--ghost btn--sm" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
}
