"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Gift, Plus, Trash2, Shuffle, Users } from "lucide-react"
import { generateSeed, generateDerangement, encodeData } from "@/lib/secret-santa"

interface ParticipantLink {
  name: string
  link: string
  target: string
}

export function ParticipantForm() {
  const [participants, setParticipants] = useState<string[]>(["", ""])
  const [currentName, setCurrentName] = useState("")
  const [generatedLinks, setGeneratedLinks] = useState<ParticipantLink[]>([])
  const [copied, setCopied] = useState<number | null>(null)

  const addParticipant = () => {
    if (currentName.trim()) {
      setParticipants([...participants.filter(Boolean), currentName.trim(), ""])
      setCurrentName("")
    }
  }

  const updateParticipant = (index: number, value: string) => {
    const updated = [...participants]
    updated[index] = value
    setParticipants(updated)
  }

  const removeParticipant = (index: number) => {
    if (participants.length > 2) {
      setParticipants(participants.filter((_, i) => i !== index))
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (index === participants.length - 1 && participants[index].trim()) {
        setParticipants([...participants, ""])
      }
    }
  }

  const generateLinks = () => {
    const validParticipants = participants.filter((p) => p.trim())
    if (validParticipants.length < 2) {
      alert("Нужно минимум 2 участника!")
      return
    }

    const seed = generateSeed()
    const assignments = generateDerangement(validParticipants, seed)

    const links: ParticipantLink[] = validParticipants.map((name, index) => {
      const targetIndex = assignments[index]
      const targetName = validParticipants[targetIndex]
      const encoded = encodeData({
        seed,
        participants: validParticipants,
        playerIndex: index,
      })
      const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
      return {
        name,
        link: `${baseUrl}/reveal?code=${encoded}`,
        target: targetName,
      }
    })

    setGeneratedLinks(links)
  }

  const copyToClipboard = async (link: string, index: number) => {
    await navigator.clipboard.writeText(link)
    setCopied(index)
    setTimeout(() => setCopied(null), 2000)
  }

  const validCount = participants.filter((p) => p.trim()).length

  return (
    <div className="space-y-8">
      <Card className="border-2 border-primary/20 shadow-xl bg-card/80 backdrop-blur">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Список участников</CardTitle>
          <CardDescription>Введите имена всех участников игры. Минимум 2 человека.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {participants.map((participant, index) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder={`Участник ${index + 1}`}
                value={participant}
                onChange={(e) => updateParticipant(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="flex-1"
              />
              {participants.length > 2 && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => removeParticipant(index)}
                  className="shrink-0 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}

          <Button
            variant="outline"
            onClick={() => setParticipants([...participants, ""])}
            className="w-full border-dashed"
          >
            <Plus className="mr-2 h-4 w-4" />
            Добавить участника
          </Button>

          <div className="pt-4">
            <Button
              onClick={generateLinks}
              disabled={validCount < 2}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              size="lg"
            >
              <Shuffle className="mr-2 h-5 w-5" />
              Распределить ({validCount} участников)
            </Button>
          </div>
        </CardContent>
      </Card>

      {generatedLinks.length > 0 && (
        <Card className="border-2 border-secondary/30 shadow-xl bg-card/80 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary/20">
              <Gift className="h-8 w-8 text-secondary" />
            </div>
            <CardTitle className="text-2xl text-secondary">Ссылки готовы! 🎉</CardTitle>
            <CardDescription>Отправьте каждому участнику его персональную ссылку</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {generatedLinks.map((item, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg bg-muted/50 border"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold shrink-0">
                    {index + 1}
                  </div>
                  <span className="font-medium truncate">{item.name}</span>
                </div>
                <Button
                  onClick={() => copyToClipboard(item.link, index)}
                  variant={copied === index ? "secondary" : "default"}
                  className="shrink-0 w-full sm:w-auto"
                >
                  {copied === index ? "Скопировано! ✓" : "Копировать ссылку"}
                </Button>
              </div>
            ))}

            <div className="mt-6 p-4 rounded-lg bg-accent/30 border border-accent/50">
              <p className="text-sm text-center text-muted-foreground">
                <strong>💡 Совет:</strong> Скопируйте ссылку и отправьте её участнику в личные сообщения. Каждый увидит
                только своего получателя подарка!
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
