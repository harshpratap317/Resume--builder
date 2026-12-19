import {  Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "sonner";

const inter =  Inter({subsets:["latin"]})

export const metadata = {
  title: "AI Resume Builder",
  description: "Build ATS-friendly resumes, cover letters and interview prep with AI.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
     appearance={{
        baseTheme: dark,
      }}
    >

    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} flex flex-col min-h-screen `}
        >
        <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
            >
            {/* header */}
            <Header/>
            <main className="flex-grow">
            {children}</main>

            <Toaster richColors/>

            {/* footer */}
            <footer className="bg-muted/50 py-12  ">
              <div className="container mx-auto px-4 text-center text-gray-200">
                <p>
                  Made with love by Harsh Thakur
                </p>
              </div>
            </footer>
          </ThemeProvider>
      </body>
    </html>
            </ClerkProvider>
  );
}
