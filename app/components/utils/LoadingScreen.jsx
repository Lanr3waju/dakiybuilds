// Single shared loading state for the whole app, replacing the
// repeated "Fetching your X, please hold on..." text blocks that were
// duplicated (with slightly different wording) on nearly every page.
function LoadingScreen() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-canvas">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-line border-t-safety" />
      </div>
    </div>
  )
}

export default LoadingScreen
