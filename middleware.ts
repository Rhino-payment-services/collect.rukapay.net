import { withAuth } from "next-auth/middleware"

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to login page
        if (req.nextUrl.pathname.startsWith("/auth/login")) {
          return true
        }
        
        // Require authentication for protected routes
        if (req.nextUrl.pathname.startsWith("/admin") || 
            req.nextUrl.pathname.startsWith("/recruiter")) {
          return !!token
        }
        
        return true
      },
    },
  }
)

export const config = {
  matcher: [
    "/admin/:path*",
    "/recruiter/:path*",
  ]
}
