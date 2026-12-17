import { Outlet } from 'react-router-dom'
import Sidebar from '../components/common/Sidebar'

function MainLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="min-w-0 flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout