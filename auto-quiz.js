// Save/load API key locally so you only paste it once
const apiKeyInput = document.getElementById("geminiApiKey");
if (apiKeyInput) {
  if (localStorage.getItem("pandulipi_gemini_key")) {
    apiKeyInput.value = localStorage.getItem("pandulipi_gemini_key");
  }
  apiKeyInput.addEventListener("input", () => {
    localStorage.setItem("pandulipi_gemini_key", apiKeyInput.value.trim());
  });
}

// Helper: convert File to Base64 for Gemini API
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result.split(",")[1];
      resolve({
        inlineData: {
          mimeType: file.type || "application/octet-stream",
          data: base64Data
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  let text = parts
    .filter((p) => typeof p?.text === "string" && !p.thought)
    .map((p) => p.text)
    .join("\n")
    .trim();

  // Strip accidental markdown code fences
  text = text.replace(/^```[a-z]*\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
  return text;
}

document.getElementById("generateQuizBtn").addEventListener("click", async () => {
  const apiKey = apiKeyInput ? apiKeyInput.value.trim() : "";
  const pdfFile = document.getElementById("quizPdfInput").files[0];
  const imgFiles = Array.from(document.getElementById("quizImgInput").files);
  const statusEl = document.getElementById("autoQuizStatus");

  // Target Pandulipi's actual Questions textarea (#mbody)
  const questionsTextarea =
    document.getElementById("mbody") ||
    document.getElementById("questionsInput");

  if (!apiKey) {
    statusEl.textContent = "Please enter your Gemini API key first.";
    return;
  }
  if (!pdfFile && imgFiles.length === 0) {
    statusEl.textContent = "Please upload at least one PDF or image.";
    return;
  }

  statusEl.textContent = "Reading files and generating quiz... Please wait.";

  try {
    const parts = [
      {
        text: `Extract all multiple-choice questions and match them with the correct answers from the attached PDF and/or images.
If there is no answer key, solve each question accurately yourself.

Output ONLY in this exact format, with an empty line between question blocks, and NO extra intro text or markdown code fences:
Question text here?
* correct option
wrong option
wrong option
wrong option
= Short explanation of why the answer is correct.

Rules:
- Put an asterisk and space (* ) ONLY before the correct option.
- Put an equals sign and space (= ) before the explanation line.
- Keep the original language (Bangla or English) of the source file.`
      }
    ];

    if (pdfFile) {
      parts.push(await fileToBase64(pdfFile));
    }

    for (const img of imgFiles) {
      parts.push(await fileToBase64(img));
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data?.error?.message || `HTTP ${response.status}`);
    }

    const quizText = extractGeminiText(data);
    if (!quizText) {
      throw new Error("No quiz text returned. Try a clearer PDF or image.");
    }

    if (questionsTextarea) {
      questionsTextarea.hidden = false;
      questionsTextarea.value = quizText;
      questionsTextarea.dispatchEvent(new Event("input", { bubbles: true }));
      questionsTextarea.scrollIntoView({ behavior: "smooth", block: "center" });
      statusEl.textContent = "Done! Review the questions below and click Publish.";
    } else {
      statusEl.textContent = "Could not find the #mbody Questions textarea on this page.";
    }
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error: " + err.message;
  }
});