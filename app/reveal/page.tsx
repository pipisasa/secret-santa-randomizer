"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Snowflakes } from "@/components/snowflakes"
import { decodeData, generateDerangement } from "@/lib/secret-santa"
import { Gift, Users, ArrowLeft, PartyPopper } from "lucide-react"
import Link from "next/link"

function RevealContent() {
  const searchParams = useSearchParams()
  const code = searchParams.get("code")

  const [revealed, setRevealed] = useState(false)
  const [data, setData] = useState<{
    name: string
    target: string
    participants: string[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!code) {
      setError("Код не найден в ссылке")
      return
    }

    const decoded = decodeData(code)
    if (!decoded) {
      setError("Неверный код")
      return
    }

    const { seed, participants, playerIndex } = decoded

    if (playerIndex < 0 || playerIndex >= participants.length) {
      setError("Неверный индекс участника")
      return
    }

    const assignments = generateDerangement(participants, seed)
    const targetIndex = assignments[playerIndex]

    setData({
      name: participants[playerIndex],
      target: participants[targetIndex],
      participants,
    })
  }, [code])

  if (error) {
    return (
      <Card className="border-2 border-destructive/30 shadow-xl bg-card/80 backdrop-blur">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-destructive">Ошибка</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              На главную
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="border-2 border-primary/20 shadow-xl bg-card/80 backdrop-blur">
        <CardContent className="p-12 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="mt-4 text-muted-foreground">Загрузка...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="border-2 border-primary/20 shadow-xl bg-card/80 backdrop-blur">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Gift className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">
            Привет, <span className="text-primary">{data.name}</span>! 👋
          </CardTitle>
          <CardDescription>Нажми кнопку, чтобы узнать кому ты даришь подарок</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!revealed ? (
            <Button
              onClick={() => setRevealed(true)}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              size="lg"
            >
              <PartyPopper className="mr-2 h-5 w-5" />
              Узнать получателя 🎁
            </Button>
          ) : (
            <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 rounded-xl bg-secondary/10 border-2 border-secondary/30">
                <p className="text-sm text-muted-foreground mb-2">Ты даришь подарок:</p>
                <p className="text-3xl font-bold text-secondary">{data.target}</p>
              </div>
              <p className="text-sm text-muted-foreground">Не забудь сохранить это в тайне! 🤫</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">Участники игры</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {data.participants.map((participant, index) => (
              <span
                key={index}
                className={`px-3 py-1 rounded-full text-sm ${
                  participant === data.name ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {participant}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Link href="/">
          <Button variant="ghost" className="text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Создать свою игру
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default function RevealPage() {
  return (
    <main className="min-h-screen relative">
      <Snowflakes />

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Тайный Санта 🎅</h1>
          <p className="text-muted-foreground">Твой секретный получатель подарка</p>
        </div>

        <Suspense
          fallback={
            <Card className="border-2 border-primary/20 shadow-xl bg-card/80 backdrop-blur">
              <CardContent className="p-12 text-center">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                <p className="mt-4 text-muted-foreground">Загрузка...</p>
              </CardContent>
            </Card>
          }
        >
          <RevealContent />
        </Suspense>
      </div>
    </main>
  )
}
