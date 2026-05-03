import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="flex min-h-screen items-center justify-center bg-background">
            <div className="text-center">
              <h1 className="text-4xl font-bold tracking-tight text-foreground font-display">
                Sonder
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">
                Depth over volume.
              </p>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
