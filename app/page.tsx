export default function HomePage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center max-w-4xl mx-auto p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to GiveBack Hub
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Empowering Communities, Changing Lives
        </p>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h2 className="text-xl font-semibold text-blue-800 mb-2">For Donors</h2>
            <p className="text-blue-600 mb-4">Donate items and track your impact</p>
            <a 
              href="/auth/user-login" 
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Sign In as Donor
            </a>
          </div>
          
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <h2 className="text-xl font-semibold text-indigo-800 mb-2">For Admins</h2>
            <p className="text-indigo-600 mb-4">Manage donations and operations</p>
            <a 
              href="/auth/admin-login" 
              className="inline-block bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700"
            >
              Sign In as Admin
            </a>
          </div>
          
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <h2 className="text-xl font-semibold text-emerald-800 mb-2">Register Your NGO</h2>
            <p className="text-emerald-600 mb-4">Join our platform to receive donations</p>
            <a 
              href="/admin-signup" 
              className="inline-block bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700"
            >
              Register NGO
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
