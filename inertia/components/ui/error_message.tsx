interface ErrorMessageProps {
  message?: string | null
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null
  return (
    <p className="node-error" role="alert">
      {message}
    </p>
  )
}
