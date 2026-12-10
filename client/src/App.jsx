import { RouterProvider } from "react-router-dom"
import { router } from "./routes/AppRoutes.jsx"
import { LangSwitch } from "./components/common/LangSwitch.jsx"
import { ApiAuthSync } from "./components/common/ApiAuthSync.jsx"

function App() {
  return (
    <>
      <ApiAuthSync />
      <RouterProvider router={router} future={{
        v7_startTransition: true,
      }} />
      {/* 全局语言切换：固定在右下角，任何页面都可用 */}
      <div className="hqb-lang-switch-fixed fixed bottom-4 right-4 z-50 rounded-full bg-white px-2 py-1 shadow-lg ring-1 ring-gray-200">
        <LangSwitch />
      </div>
    </>
  )
}

export default App
