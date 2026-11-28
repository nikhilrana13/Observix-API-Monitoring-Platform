import { useEffect, useRef, useState } from "react";
import { FiAlertTriangle, FiCheck, FiCopy } from "react-icons/fi";
import Footer from "../components/common/Footer";
import Navbar from "../components/common/Navbar";

const API_URL =
  "https://observix-api-monitoring-platform-backend.onrender.com/api/monitor";

/* ------------------------------------------------------------------ */
/* Scoped theme (applies to the Docs page only)                        */
/* ------------------------------------------------------------------ */

const DOCS_THEME = {
  "--ox-bg": "#0B0917",
  "--ox-surface": "#14112B",
  "--ox-surface-raised": "#1C1635",
  "--ox-surface-hover": "#241C45",
  "--ox-overlay": "rgba(8, 6, 18, 0.75)",

  "--ox-border": "rgba(255, 255, 255, 0.10)",
  "--ox-border-hover": "rgba(255, 255, 255, 0.20)",
  "--ox-border-subtle": "rgba(255, 255, 255, 0.06)",

  "--ox-text-primary": "#FFFFFF",
  "--ox-text-secondary": "#9CA3AF",
  "--ox-text-muted": "#6B7280",

  "--ox-primary": "#7C3AED",
  "--ox-primary-hover": "#8B5CF6",
  "--ox-primary-active": "#5B13EC",
  "--ox-primary-subtle": "rgba(124, 58, 237, 0.14)",
  "--ox-primary-border": "rgba(124, 58, 237, 0.40)",
  "--ox-on-primary": "#FFFFFF",
  "--ox-ring": "rgba(124, 58, 237, 0.60)",
};

/* ------------------------------------------------------------------ */
/* Integration content                                                 */
/* ------------------------------------------------------------------ */

const LANGUAGES = [
  {
    id: "node",
    name: "Node.js",
    framework: "Express",
    requires: "Node.js 18+ · Express 4/5 · ES modules",
    steps: {
      install: {
        note: "Add axios to your project. Your package.json needs \"type\": \"module\".",
        blocks: [{ label: "Shell", code: "npm install axios" }],
      },
      middleware: {
        note: "Telemetry is sent after the response finishes. Failures are logged and never reach your users.",
        blocks: [
          {
            label: "JavaScript",
            filename: "observix.js",
            code: `import axios from "axios";

const OBSERVIX_API_URL =
  "${API_URL}";

export const observixMiddleware = (apiKey) => {
  return (req, res, next) => {
    if (
      req.method === "HEAD" ||
      req.method === "OPTIONS" ||
      req.originalUrl.startsWith("/favicon.ico")
    ) {
      return next();
    }

    const start = Date.now();

    res.on("finish", async () => {
      try {
        await axios.post(
          OBSERVIX_API_URL,
          {
            apiKey,
            endpoint: req.originalUrl.split("?")[0],
            method: req.method,
            statusCode: res.statusCode,
            responseTime: Date.now() - start,
            ip: req.ip,
            userAgent: req.headers["user-agent"] || "unknown",
            timestamp: new Date().toISOString(),
          },
          { timeout: 5000 }
        );
      } catch (err) {
        console.error({
          message: err.message,
          code: err.code,
          status: err.response?.status,
          data: err.response?.data,
        });
      }
    });

    next();
  };
};`,
          },
        ],
      },
      usage: {
        note: "Register the middleware before your routes.",
        blocks: [
          {
            label: "JavaScript",
            filename: "server.js",
            code: `import express from "express";
import { observixMiddleware } from "./observix.js";

const app = express();

app.use(observixMiddleware("YOUR_API_KEY"));

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.listen(3000, () => console.log("Server running on port 3000"));`,
          },
        ],
      },
      verify: {
        note: "Start the server, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `node server.js
curl -i http://localhost:3000/`,
          },
        ],
      },
    },
  },
  {
    id: "fastapi",
    name: "Python",
    framework: "FastAPI",
    requires: "Python 3.9+ · FastAPI · httpx",
    steps: {
      install: {
        note: "httpx is used for non-blocking delivery.",
        blocks: [{ label: "Shell", code: "pip install fastapi uvicorn httpx" }],
      },
      middleware: {
        note: "Delivery runs as a background task. Response time is measured until the response headers are ready.",
        blocks: [
          {
            label: "Python",
            filename: "observix.py",
            code: `import asyncio
import time
from datetime import datetime, timezone

import httpx
from fastapi import FastAPI, Request

OBSERVIX_API_URL = (
    "${API_URL}"
)

_client = httpx.AsyncClient(timeout=5.0)
_pending = set()


async def _send(payload: dict) -> None:
    try:
        await _client.post(OBSERVIX_API_URL, json=payload)
    except Exception as err:
        print(f"[observix] delivery failed: {err}")


def install_observix(app: FastAPI, api_key: str) -> None:
    @app.middleware("http")
    async def observix_middleware(request: Request, call_next):
        if request.method in ("HEAD", "OPTIONS"):
            return await call_next(request)

        start = time.perf_counter()
        status_code = 500
        try:
            response = await call_next(request)
            status_code = response.status_code
            return response
        finally:
            payload = {
                "apiKey": api_key,
                "endpoint": request.url.path,
                "method": request.method,
                "statusCode": status_code,
                "responseTime": round((time.perf_counter() - start) * 1000),
                "ip": request.client.host if request.client else "unknown",
                "userAgent": request.headers.get("user-agent", "unknown"),
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
            task = asyncio.create_task(_send(payload))
            _pending.add(task)
            task.add_done_callback(_pending.discard)`,
          },
        ],
      },
      usage: {
        note: "Call install_observix once after creating the app.",
        blocks: [
          {
            label: "Python",
            filename: "main.py",
            code: `from fastapi import FastAPI

from observix import install_observix

app = FastAPI()
install_observix(app, "YOUR_API_KEY")


@app.get("/")
def root():
    return {"message": "Hello World"}`,
          },
        ],
      },
      verify: {
        note: "Start the server, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `uvicorn main:app --port 8000
curl -i http://localhost:8000/`,
          },
        ],
      },
    },
  },
  {
    id: "flask",
    name: "Python",
    framework: "Flask",
    requires: "Python 3.9+ · Flask 2+ · requests",
    steps: {
      install: {
        note: "requests sends the telemetry from a background thread.",
        blocks: [{ label: "Shell", code: "pip install flask requests" }],
      },
      middleware: {
        note: "Hooks run around each request. Delivery happens on a daemon thread, so it never blocks the response.",
        blocks: [
          {
            label: "Python",
            filename: "observix.py",
            code: `import threading
import time
from datetime import datetime, timezone

import requests
from flask import Flask, g, request

OBSERVIX_API_URL = (
    "${API_URL}"
)


def _send(payload: dict) -> None:
    try:
        requests.post(OBSERVIX_API_URL, json=payload, timeout=5)
    except requests.RequestException as err:
        print(f"[observix] delivery failed: {err}")


def init_observix(app: Flask, api_key: str) -> None:
    @app.before_request
    def _observix_start():
        g.observix_start = time.perf_counter()

    @app.after_request
    def _observix_track(response):
        if request.method in ("HEAD", "OPTIONS"):
            return response

        start = g.get("observix_start", time.perf_counter())
        payload = {
            "apiKey": api_key,
            "endpoint": request.path,
            "method": request.method,
            "statusCode": response.status_code,
            "responseTime": round((time.perf_counter() - start) * 1000),
            "ip": request.remote_addr or "unknown",
            "userAgent": request.headers.get("User-Agent", "unknown"),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        threading.Thread(target=_send, args=(payload,), daemon=True).start()
        return response`,
          },
        ],
      },
      usage: {
        note: "Call init_observix once after creating the app.",
        blocks: [
          {
            label: "Python",
            filename: "app.py",
            code: `from flask import Flask

from observix import init_observix

app = Flask(__name__)
init_observix(app, "YOUR_API_KEY")


@app.get("/")
def root():
    return {"message": "Hello World"}`,
          },
        ],
      },
      verify: {
        note: "Start the server, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `flask --app app run --port 5000
curl -i http://localhost:5000/`,
          },
        ],
      },
    },
  },
  {
    id: "spring",
    name: "Java",
    framework: "Spring Boot",
    requires: "Java 17+ · Spring Boot 3 (jakarta.servlet)",
    steps: {
      install: {
        note: "No extra dependency is needed beyond spring-boot-starter-web. Store the key in application.properties. On Spring Boot 2, replace jakarta.servlet imports with javax.servlet.",
        blocks: [
          {
            label: "Properties",
            filename: "src/main/resources/application.properties",
            code: "observix.api-key=YOUR_API_KEY",
          },
        ],
      },
      middleware: {
        note: "A OncePerRequestFilter sends telemetry asynchronously after the filter chain completes.",
        blocks: [
          {
            label: "Java",
            filename: "ObservixFilter.java",
            code: `package com.example.observix;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class ObservixFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(ObservixFilter.class);
    private static final URI OBSERVIX_API_URL = URI.create(
        "${API_URL}");

    private final HttpClient client = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(5))
        .build();
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("\${observix.api-key}")
    private String apiKey;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String method = request.getMethod();
        return "HEAD".equalsIgnoreCase(method) || "OPTIONS".equalsIgnoreCase(method);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        long start = System.nanoTime();
        try {
            chain.doFilter(request, response);
        } finally {
            long elapsedMs = (System.nanoTime() - start) / 1_000_000;
            send(request, response, elapsedMs);
        }
    }

    private void send(HttpServletRequest request, HttpServletResponse response, long elapsedMs) {
        try {
            String userAgent = request.getHeader("User-Agent");

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("apiKey", apiKey);
            payload.put("endpoint", request.getRequestURI());
            payload.put("method", request.getMethod());
            payload.put("statusCode", response.getStatus());
            payload.put("responseTime", elapsedMs);
            payload.put("ip", request.getRemoteAddr());
            payload.put("userAgent", userAgent != null ? userAgent : "unknown");
            payload.put("timestamp", Instant.now().toString());

            HttpRequest httpRequest = HttpRequest.newBuilder(OBSERVIX_API_URL)
                .timeout(Duration.ofSeconds(5))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(payload)))
                .build();

            client.sendAsync(httpRequest, HttpResponse.BodyHandlers.discarding())
                .exceptionally(err -> {
                    log.warn("Observix delivery failed: {}", err.getMessage());
                    return null;
                });
        } catch (Exception err) {
            log.warn("Observix telemetry error: {}", err.getMessage());
        }
    }
}`,
          },
        ],
      },
      usage: {
        note: "The @Component annotation registers the filter automatically. Make sure it sits under your @SpringBootApplication package so component scanning finds it.",
        blocks: [
          {
            label: "Java",
            filename: "DemoApplication.java",
            code: `package com.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication(scanBasePackages = "com.example")
@RestController
public class DemoApplication {

    @GetMapping("/")
    public String hello() {
        return "Hello World";
    }

    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}`,
          },
        ],
      },
      verify: {
        note: "Start the app, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `./mvnw spring-boot:run
curl -i http://localhost:8080/`,
          },
        ],
      },
    },
  },
  {
    id: "laravel",
    name: "PHP",
    framework: "Laravel",
    requires: "PHP 8.1+ · Laravel 10/11 (Http client)",
    steps: {
      install: {
        note: "Generate the middleware, then store the key in your environment and expose it through config.",
        blocks: [
          { label: "Shell", code: "php artisan make:middleware ObservixMiddleware" },
          { label: "Env", filename: ".env", code: "OBSERVIX_API_KEY=YOUR_API_KEY" },
          {
            label: "PHP",
            filename: "config/services.php",
            code: `return [
    // ...existing services

    'observix' => [
        'key' => env('OBSERVIX_API_KEY'),
    ],
];`,
          },
        ],
      },
      middleware: {
        note: "terminate() runs after the response is sent to the client, so it does not add latency to the response.",
        blocks: [
          {
            label: "PHP",
            filename: "app/Http/Middleware/ObservixMiddleware.php",
            code: `<?php

namespace App\\Http\\Middleware;

use Closure;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;
use Illuminate\\Support\\Facades\\Log;
use Symfony\\Component\\HttpFoundation\\Response;

class ObservixMiddleware
{
    private const API_URL =
        '${API_URL}';

    public function handle(Request $request, Closure $next): Response
    {
        $request->attributes->set('observix_start', microtime(true));

        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        if (in_array($request->method(), ['HEAD', 'OPTIONS'], true)) {
            return;
        }

        $start = $request->attributes->get('observix_start', microtime(true));

        try {
            Http::timeout(5)->acceptJson()->post(self::API_URL, [
                'apiKey' => config('services.observix.key'),
                'endpoint' => $request->getPathInfo(),
                'method' => $request->method(),
                'statusCode' => $response->getStatusCode(),
                'responseTime' => (int) round((microtime(true) - $start) * 1000),
                'ip' => $request->ip() ?? 'unknown',
                'userAgent' => $request->userAgent() ?? 'unknown',
                'timestamp' => now()->toISOString(),
            ]);
        } catch (\\Throwable $err) {
            Log::warning('Observix delivery failed: ' . $err->getMessage());
        }
    }
}`,
          },
        ],
      },
      usage: {
        note: "Laravel 11 registers global middleware in bootstrap/app.php. On Laravel 10, add the class to the $middleware array in app/Http/Kernel.php.",
        blocks: [
          {
            label: "PHP",
            filename: "bootstrap/app.php",
            code: `use App\\Http\\Middleware\\ObservixMiddleware;
use Illuminate\\Foundation\\Configuration\\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    // ...
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->append(ObservixMiddleware::class);
    })
    // ...
    ->create();`,
          },
        ],
      },
      verify: {
        note: "Start the server, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `php artisan serve --port=8000
curl -i http://localhost:8000/`,
          },
        ],
      },
    },
  },
  {
    id: "go",
    name: "Go",
    framework: "net/http",
    requires: "Go 1.21+ · standard library only",
    steps: {
      install: {
        note: "No third-party packages. Create the package folder inside your module.",
        blocks: [
          {
            label: "Shell",
            code: `go mod init example.com/myapp
mkdir observix`,
          },
        ],
      },
      middleware: {
        note: "Wraps any http.Handler. Telemetry is sent from a goroutine after the handler returns.",
        blocks: [
          {
            label: "Go",
            filename: "observix/observix.go",
            code: `package observix

import (
	"bytes"
	"encoding/json"
	"log"
	"net"
	"net/http"
	"time"
)

const apiURL = "${API_URL}"

var client = &http.Client{Timeout: 5 * time.Second}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (r *statusRecorder) WriteHeader(code int) {
	r.status = code
	r.ResponseWriter.WriteHeader(code)
}

// Unwrap lets http.ResponseController reach the underlying writer.
func (r *statusRecorder) Unwrap() http.ResponseWriter {
	return r.ResponseWriter
}

func send(payload map[string]any) {
	body, err := json.Marshal(payload)
	if err != nil {
		log.Printf("[observix] marshal failed: %v", err)
		return
	}

	resp, err := client.Post(apiURL, "application/json", bytes.NewReader(body))
	if err != nil {
		log.Printf("[observix] delivery failed: %v", err)
		return
	}
	resp.Body.Close()
}

// Middleware reports every request except HEAD and OPTIONS to Observix.
func Middleware(apiKey string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Method == http.MethodHead || r.Method == http.MethodOptions {
				next.ServeHTTP(w, r)
				return
			}

			start := time.Now()
			rec := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
			next.ServeHTTP(rec, r)

			ip, _, err := net.SplitHostPort(r.RemoteAddr)
			if err != nil {
				ip = r.RemoteAddr
			}
			userAgent := r.UserAgent()
			if userAgent == "" {
				userAgent = "unknown"
			}

			go send(map[string]any{
				"apiKey":       apiKey,
				"endpoint":     r.URL.Path,
				"method":       r.Method,
				"statusCode":   rec.status,
				"responseTime": time.Since(start).Milliseconds(),
				"ip":           ip,
				"userAgent":    userAgent,
				"timestamp":    time.Now().UTC().Format(time.RFC3339Nano),
			})
		})
	}
}`,
          },
        ],
      },
      usage: {
        note: "Wrap your router. Replace example.com/myapp with your module path.",
        blocks: [
          {
            label: "Go",
            filename: "main.go",
            code: `package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"example.com/myapp/observix"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Hello World")
	})

	handler := observix.Middleware(os.Getenv("OBSERVIX_API_KEY"))(mux)

	log.Println("Server running on :8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}`,
          },
        ],
      },
      verify: {
        note: "Start the server, send a request, then open your project in the Observix dashboard.",
        blocks: [
          {
            label: "Shell",
            code: `OBSERVIX_API_KEY=YOUR_API_KEY go run .
curl -i http://localhost:8080/`,
          },
        ],
      },
    },
  },
];

const STEPS = [
  { id: "step-1", key: "install", title: "Prerequisites and installation" },
  { id: "step-2", key: "middleware", title: "Create the middleware" },
  { id: "step-3", key: "usage", title: "Add it to your application" },
  { id: "step-4", key: "verify", title: "Verify telemetry" },
];

const PAYLOAD_FIELDS = [
  ["apiKey", "string", "Project API key. Sent in the JSON body."],
  ["endpoint", "string", "Request path without query parameters."],
  ["method", "string", "HTTP method, for example GET or POST."],
  ["statusCode", "number", "Response status code."],
  ["responseTime", "number", "Duration in milliseconds."],
  ["ip", "string", "Client IP address."],
  ["userAgent", "string", "Value of the User-Agent header."],
  ["timestamp", "string", "ISO 8601 timestamp of the request."],
];

const MONOGRAM = { node: "JS", fastapi: "PY", flask: "PY", spring: "JV", laravel: "PHP", go: "GO" };

const GETTING_STARTED = [
  { title: "Create a project", text: "Add a project from your Observix dashboard." },
  { title: "Copy the API key", text: "A key is generated automatically for every project." },
  { title: "Paste the middleware", text: "Pick your stack below and add it to your server." },
];

const NAV = [
  { id: "getting-started", label: "Getting started" },
  { id: "language", label: "Choose your stack" },
  ...STEPS.map((s, i) => ({ id: s.id, label: `${i + 1}. ${s.title}`, sub: true })),
  { id: "payload", label: "Payload reference" },
];
const NAV_IDS = NAV.map((n) => n.id);

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

// Tracks which section is currently under the top of the viewport.
const useActiveSection = (ids, resetKey) => {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -60% 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids, resetKey]);

  return active;
};

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

const CodeBlock = ({ code, label, filename }) => {
  const [status, setStatus] = useState("idle");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 1800);
  };

  const copied = status === "copied";
  const failed = status === "error";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-canvas">
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="type-overline shrink-0">{label}</span>
          {filename && (
            <span className="truncate font-mono text-xs text-text-secondary">{filename}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${filename || label} code`}
          className={`flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 ${
            copied
              ? "border-success bg-success-subtle text-success"
              : failed
              ? "border-error bg-error-subtle text-error"
              : "border-border text-text-secondary hover:border-border-hover hover:bg-surface-raised hover:text-text-primary"
          }`}
        >
          {copied ? <FiCheck size={14} aria-hidden="true" /> : <FiCopy size={14} aria-hidden="true" />}
          {copied ? "Copied" : failed ? "Copy failed" : "Copy"}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Code copied to clipboard" : failed ? "Copy failed" : ""}
        </span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-relaxed text-text-primary">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const Step = ({ id, number, title, note, blocks }) => (
  <section id={id} className="scroll-mt-24">
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-primary-border bg-primary-subtle font-mono text-xs font-semibold text-primary">
        {number}
      </span>
      <div className="min-w-0">
        <h3 className="type-section-title">{title}</h3>
        {note && <p className="type-body mt-1">{note}</p>}
      </div>
    </div>
    <div className="space-y-3 sm:pl-10">
      {blocks.map((b) => (
        <CodeBlock key={`${b.filename || ""}${b.label}${b.code.slice(0, 24)}`} {...b} />
      ))}
    </div>
  </section>
);

const LanguageSelector = ({ value, onChange }) => {
  const handleKeyDown = (e, index) => {
    const last = LANGUAGES.length - 1;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = index === last ? 0 : index + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = index === 0 ? last : index - 1;
    if (next === null) return;
    e.preventDefault();
    onChange(LANGUAGES[next].id);
    document.getElementById(`tab-${LANGUAGES[next].id}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Select your language and framework"
      className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3"
    >
      {LANGUAGES.map((lang, index) => {
        const active = lang.id === value;
        return (
          <button
            key={lang.id}
            type="button"
            role="tab"
            id={`tab-${lang.id}`}
            aria-selected={active}
            aria-controls="language-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(lang.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`group relative flex w-44 shrink-0 snap-start items-center gap-3 overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 sm:w-auto ${
              active
                ? "border-primary bg-primary-subtle shadow-md"
                : "border-border bg-surface hover:-translate-y-px hover:border-border-hover hover:bg-surface-raised"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors duration-200 ${
                active
                  ? "bg-primary text-on-primary"
                  : "bg-surface-raised text-text-secondary group-hover:text-text-primary"
              }`}
            >
              {MONOGRAM[lang.id]}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block truncate text-sm font-semibold ${
                  active ? "text-text-primary" : "text-text-secondary group-hover:text-text-primary"
                }`}
              >
                {lang.name}
              </span>
              <span className={`block truncate text-xs ${active ? "text-primary" : "text-text-muted"}`}>
                {lang.framework}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                active
                  ? "scale-100 bg-primary text-on-primary opacity-100"
                  : "scale-75 border border-border opacity-60"
              }`}
            >
              {active && <FiCheck size={12} strokeWidth={3} />}
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-0.5 bg-primary transition-opacity duration-200 ${
                active ? "opacity-100" : "opacity-0"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Docs = () => {
  const [langId, setLangId] = useState("node");
  const lang = LANGUAGES.find((l) => l.id === langId);
  const activeSection = useActiveSection(NAV_IDS, langId);

  return (
    <>
      <Navbar />
      <div style={DOCS_THEME} className="min-h-screen bg-canvas text-text-primary">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14 lg:px-8 lg:py-14">
          {/* Docs navigation */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <nav aria-label="Documentation">
                <p className="type-overline mb-3">On this page</p>
                <ul className="border-l border-border">
                  {NAV.map((item) => {
                    const active = activeSection === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          aria-current={active ? "location" : undefined}
                          className={`-ml-px block border-l py-1.5 text-sm transition-colors duration-150 ${
                            item.sub ? "pl-7" : "pl-4"
                          } ${
                            active
                              ? "border-primary font-medium text-primary"
                              : "border-transparent text-text-secondary hover:border-text-muted hover:text-text-primary"
                          }`}
                        >
                          {item.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Current stack */}
              <div className="rounded-xl border border-border bg-surface p-3">
                <p className="type-overline mb-2">Viewing</p>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-on-primary">
                    {MONOGRAM[lang.id]}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">{lang.name}</p>
                    <p className="truncate text-xs text-primary">{lang.framework}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="min-w-0 max-w-3xl space-y-16">
            {/* Header */}
            <header>
              <p className="type-overline mb-3">Documentation</p>
              <h1 className="type-page-title">Observix Documentation</h1>
              <p className="type-body mt-3 max-w-2xl text-base">
                Observix monitors your API by receiving one small telemetry event per request. Add a
                few lines of middleware to your server and every request, status code and response
                time shows up in your dashboard.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-text-secondary">
                  <span className="text-primary">POST</span> /api/monitor
                </span>
                <span className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-text-secondary">
                  6 stacks
                </span>
                <span className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-text-secondary">
                  No SDK required
                </span>
              </div>
            </header>

            {/* Getting started */}
            <section id="getting-started" className="scroll-mt-24">
              <h2 className="type-section-title mb-4">Getting started</h2>
              <ol className="grid gap-3 sm:grid-cols-3">
                {GETTING_STARTED.map((item, i) => (
                  <li key={item.title} className="rounded-xl border border-border bg-surface p-4">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface-raised font-mono text-xs text-text-secondary">
                      {i + 1}
                    </span>
                    <p className="type-card-title mt-3">{item.title}</p>
                    <p className="type-caption mt-1 text-text-secondary">{item.text}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-warning bg-warning-subtle p-4">
                <FiAlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
                <p className="text-sm text-text-primary">
                  <span className="font-semibold">Keep your API key server-side.</span>{" "}
                  <span className="text-text-secondary">
                    It is sent in the JSON body of each request. Load it from an environment variable
                    or config, and never ship it in browser or mobile client code.
                  </span>
                </p>
              </div>
            </section>

            {/* Language selector */}
            <section id="language" className="scroll-mt-24">
              <h2 className="type-section-title mb-1">Choose your stack</h2>
              <p className="type-body mb-4">
                Every snippet below updates when you switch. These are copy-paste templates, not
                published SDK packages, so test them in your own environment before shipping.
              </p>
              <LanguageSelector value={langId} onChange={setLangId} />
            </section>

            {/* Steps */}
            <div
              key={lang.id}
              id="language-panel"
              role="tabpanel"
              aria-labelledby={`tab-${lang.id}`}
              className="animate-fadeIn space-y-12"
            >
              <div className="flex items-center gap-3 rounded-xl border border-primary-border bg-primary-subtle px-4 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-[0.6875rem] font-semibold text-on-primary">
                  {MONOGRAM[lang.id]}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary">
                    Integration guide · {lang.name} {lang.framework}
                  </p>
                  <p className="type-caption truncate">{lang.requires}</p>
                </div>
              </div>

              {STEPS.map((s, i) => (
                <Step
                  key={s.id}
                  id={s.id}
                  number={i + 1}
                  title={s.title}
                  note={lang.steps[s.key].note}
                  blocks={lang.steps[s.key].blocks}
                />
              ))}
            </div>

            {/* Payload reference */}
            <section id="payload" className="scroll-mt-24">
              <h2 className="type-section-title mb-2">Payload reference</h2>
              <p className="type-body mb-4">
                Every integration sends a <code className="font-mono text-text-primary">POST</code> request
                with a JSON body to the endpoint below.
              </p>
              <div className="mb-4">
                <CodeBlock label="Endpoint" code={`POST ${API_URL}`} />
              </div>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="bg-surface">
                    <tr>
                      {["Field", "Type", "Description"].map((h) => (
                        <th key={h} scope="col" className="type-overline px-4 py-3 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PAYLOAD_FIELDS.map(([field, type, desc]) => (
                      <tr key={field} className="border-t border-border transition-colors hover:bg-surface">
                        <td className="px-4 py-3 font-mono text-[0.8125rem] text-primary">{field}</td>
                        <td className="px-4 py-3 font-mono text-[0.8125rem] text-text-secondary">{type}</td>
                        <td className="px-4 py-3 text-text-secondary">{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="type-body mt-5 list-disc space-y-1.5 pl-5">
                <li>Telemetry is sent after your response finishes, with a 5 second timeout.</li>
                <li>Delivery errors are logged and never thrown into your application.</li>
                <li>HEAD and OPTIONS requests are skipped, and query strings are removed from endpoints.</li>
              </ul>
            </section>
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Docs;