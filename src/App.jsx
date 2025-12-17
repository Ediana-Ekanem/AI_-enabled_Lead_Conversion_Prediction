import Login from "./components/Login";

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg">
        {/* <h1 className="text-2xl font-bold text-blue-600 mb-4">
          Tailwind is working 🎉
        </h1> */}
        <Login/>
      </div>
    </div>
  )
}
