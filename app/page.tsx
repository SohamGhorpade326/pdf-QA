"use client";

import { useState, useRef, FormEvent, ChangeEvent } from "react";
import { Spinner } from "@/components/ui/spinner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }
    setIsProcessing(true);
    setError("");
    setMessages([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload and process PDF.");

      setIsReady(true);
      setMessages([{ role: "assistant", content: `Ready! You can now ask questions about ${file.name}.` }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
      setIsReady(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuestionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentQuestion.trim() || !isReady) return;

    const newMessages: Message[] = [...messages, { role: "user", content: currentQuestion }];
    setMessages(newMessages);
    setCurrentQuestion("");
    setIsProcessing(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentQuestion }),
      });

      if (!response.ok) throw new Error("Failed to get an answer.");

      const { answer } = await response.json();
      setMessages([...newMessages, { role: "assistant", content: answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-gray-50 p-4 sm:p-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">Mini PDF Q&A App</h1>

        {/* Upload Section */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-3">1. Upload your PDF</h2>
          <div className="flex items-center space-x-4">
            <input type="file" accept=".pdf" ref={fileInputRef} onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
            <button onClick={handleUpload} disabled={!file || isProcessing}
              className="px-4 py-2 bg-violet-600 text-white rounded-full font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]">
              {isProcessing ? <Spinner /> : "Process"}
            </button>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        {/* Chat Section */}
        {isReady && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">2. Ask a Question</h2>
            <div className="h-80 overflow-y-auto mb-4 p-4 border rounded-md bg-gray-50 space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-3 rounded-lg max-w-sm ${msg.role === "user" ? "bg-violet-500 text-white" : "bg-gray-200 text-gray-800"}`}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleQuestionSubmit} className="flex items-center space-x-2">
              <input type="text" value={currentQuestion} onChange={(e) => setCurrentQuestion(e.target.value)}
                placeholder="Type your question here..." className="w-full p-2 border rounded-md focus:ring-2 focus:ring-violet-500 focus:outline-none"
                disabled={!isReady || isProcessing} />
              <button type="submit" disabled={!isReady || isProcessing || !currentQuestion.trim()}
                className="px-4 py-2 bg-violet-600 text-white rounded-md font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed">
                Ask
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
