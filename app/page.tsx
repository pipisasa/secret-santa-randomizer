import { ParticipantForm } from "@/components/participant-form"
import { Snowflakes } from "@/components/snowflakes"
import { Gift } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen relative">
      <Snowflakes />

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-2xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 blur-xl bg-primary/30 rounded-full" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Gift className="h-12 w-12" />
              </div>
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Тайный Санта 🎅</h1>

          <p className="text-lg text-muted-foreground max-w-md mx-auto text-pretty">
            Распределите участников для обмена подарками. Работает без сервера — все данные в ссылке!
          </p>
        </div>

        <ParticipantForm />

        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>🎄 Счастливого Нового Года! 🎄</p>
          <p className="mt-2">
            made by{" "}
            <a
              href="https://github.com/pipisasa"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              @pipisasa
            </a>{" "}
            with ❤️
          </p>
        </footer>
      </div>
    </main>
  )
}
