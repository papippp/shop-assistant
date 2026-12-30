import { useState } from 'react'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Alert from 'react-bootstrap/Alert'

export default function Chat() {
    const [message, setMessage] = useState('')
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(e) {
        e.preventDefault()
        const text = message.trim()
        if (!text || loading) return

        const nextMessages = [...messages, { role: 'user', text }]
        setMessage(nextMessages)
        setMessage('')
        setError('')
        setLoading(true)

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: nextMessages.slice(-19) }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error)

            setMessages((prev) => [...prev, { role: 'ai', text: data.reply }])
        } catch (err) {
            console.error(err)
            setError('Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container py-4" style={{ maxWidth: 600 }}>
            <h1 className="h4 mb-3">Shop Assistant</h1>

            {messages.map((m, i) => (
                <div key={i} className={m.role === 'user' ? 'text-end mb-2' : 'mb-2'}>
                    <span
                        className={`d-inline-block text-start p-2 rounded ${m.role === 'user' ? 'bg-primary text-white' : 'bg-light text-dark'
                            }`}
                        style={{ whiteSpace: 'pre-wrap' }}
                    >
                        {m.text}
                    </span>
                </div>
            ))}

            {loading && <p className="text-muted">Typing...</p>}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="message">
                    <Form.Label>Your message</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        maxLength={2000}
                        placeholder="Send a message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </Form.Group>
                <Button type="submit" disabled={loading || !message.trim()}>
                    Send
                </Button>
            </Form>
        </div>
    )
}