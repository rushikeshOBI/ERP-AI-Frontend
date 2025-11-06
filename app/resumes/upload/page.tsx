import { Toaster } from "@/components/ui/toaster"
import ResumeUploadClient from "./resume-upload-client"

export default function ResumeUploadPage() {
  return (
    <main className="min-h-dvh bg-background flex items-center justify-center">
      <section className="w-full max-w-6xl px-4 md:px-6 py-8 md:py-12 rounded-xl border bg-card shadow-sm">
        <header className="mb-6 text-center">
          <h1 className="text-pretty text-2xl font-semibold text-foreground">Resume Upload</h1>
          <p className="text-muted-foreground">
            Upload a resume (PDF, DOCX, or image). We’ll parse it, show you the details to verify, then confirm.
          </p>
        </header>

        <ResumeUploadClient />
      </section>

      <Toaster />
    </main>
  )
}
