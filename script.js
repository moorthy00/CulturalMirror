const audienceProfiles = {
  american: {
    label: "American workplace",
    style: "Direct, fast-moving, task-focused",
    readinessThreshold: 2,
    rules: [
      {
        phrase: "crush this deadline",
        severity: "medium",
        category: "High-pressure wording",
        concern: "The phrase can sound aggressive or overly forceful in formal written communication.",
        culturalNote: "American teams often accept energetic language internally, but it may still feel too intense in formal email.",
        rewrite: "meet this deadline successfully"
      },
      {
        phrase: "no-brainer",
        severity: "medium",
        category: "Dismissive phrasing",
        concern: "It may imply the decision is obvious and shut down discussion.",
        culturalNote: "In direct cultures this can still read as dismissive if the audience expects collaborative reasoning.",
        rewrite: "a straightforward next step"
      },
      {
        phrase: "ASAP",
        severity: "low",
        category: "Urgency marker",
        concern: "The wording may feel abrupt without context or priority framing.",
        culturalNote: "American workplace writing often uses urgency markers, but explicit context improves tone.",
        rewrite: "as soon as practical"
      }
    ]
  },
  japanese: {
    label: "Japanese business communication",
    style: "Polite, relationship-preserving, indirect when needed",
    readinessThreshold: 1,
    rules: [
      {
        phrase: "crush this deadline",
        severity: "high",
        category: "Aggressive expression",
        concern: "The word choice can imply pressure, confrontation, or unnecessary force.",
        culturalNote: "Japanese business writing often favors calm, respectful expressions that preserve harmony and avoid imposing tone.",
        rewrite: "work together to achieve this deadline steadily"
      },
      {
        phrase: "steps up",
        severity: "medium",
        category: "Pressure on peers",
        concern: "This wording may sound like public pressure on the reader's performance.",
        culturalNote: "Messages are often softened to emphasize coordination rather than individual pressure.",
        rewrite: "continues supporting the effort"
      },
      {
        phrase: "hustle",
        severity: "medium",
        category: "Informal intensity",
        concern: "It may sound casual or overly forceful for formal professional communication.",
        culturalNote: "Japanese business writing usually avoids slang-like motivation words in formal messages.",
        rewrite: "focused effort"
      },
      {
        phrase: "no-brainer",
        severity: "high",
        category: "Overly absolute language",
        concern: "It may sound dismissive and leave little room for thoughtful discussion.",
        culturalNote: "Indirect phrasing is often preferred when presenting a decision or recommendation.",
        rewrite: "a practical approach we may consider"
      },
      {
        phrase: "get it done ASAP",
        severity: "medium",
        category: "Urgent imperative",
        concern: "The phrase combines command-like tone with strong urgency.",
        culturalNote: "Adding context and appreciation usually sounds more respectful in Japanese-oriented business writing.",
        rewrite: "complete it within the requested timeline"
      }
    ]
  },
  multinational: {
    label: "Multinational team",
    style: "Clear, neutral, respectful",
    readinessThreshold: 2,
    rules: [
      {
        phrase: "crush this deadline",
        severity: "high",
        category: "Idiomatic pressure",
        concern: "Idiomatic aggressive wording may confuse or unsettle non-native readers.",
        culturalNote: "Neutral global business English works better than culture-specific idioms.",
        rewrite: "deliver this deadline successfully"
      },
      {
        phrase: "steps up",
        severity: "medium",
        category: "Ambiguous performance language",
        concern: "The phrase can feel evaluative rather than collaborative.",
        culturalNote: "Global teams often respond better to shared-responsibility wording.",
        rewrite: "contributes actively"
      },
      {
        phrase: "hustle",
        severity: "medium",
        category: "Informal slang",
        concern: "The term may be unclear or feel overly casual for international readers.",
        culturalNote: "Simple, literal language improves clarity across cultures.",
        rewrite: "focused effort"
      },
      {
        phrase: "no-brainer",
        severity: "high",
        category: "Idiomatic dismissal",
        concern: "The expression is informal and may not translate well culturally.",
        culturalNote: "Multinational communication benefits from plain, non-idiomatic wording.",
        rewrite: "a straightforward option"
      },
      {
        phrase: "ASAP",
        severity: "medium",
        category: "Compressed urgency",
        concern: "The abbreviation can sound abrupt without a concrete timeframe.",
        culturalNote: "A precise deadline is often clearer and more respectful in global teams.",
        rewrite: "as soon as possible within the agreed timeline"
      }
    ]
  }
};

const severityRank = {
  low: 1,
  medium: 2,
  high: 3
};

const severityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High"
};

const form = document.getElementById("analyzer-form");
const messageInput = document.getElementById("message-input");
const audienceSelect = document.getElementById("audience-select");
const contextSelect = document.getElementById("context-select");
const highlightedMessage = document.getElementById("highlighted-message");
const issuesList = document.getElementById("issues-list");
const explanationPanel = document.getElementById("explanation-panel");
const rewrittenMessage = document.getElementById("rewritten-message");
const copyButton = document.getElementById("copy-button");
const detectedCountPill = document.getElementById("detected-count-pill");
const readyIndicator = document.getElementById("ready-indicator");

let currentResult = null;
let selectedIssueIndex = 0;

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sortMatches(matches) {
  return [...matches].sort((left, right) => {
    if (left.start !== right.start) {
      return left.start - right.start;
    }
    return right.phrase.length - left.phrase.length;
  });
}

function detectIssues(message, audience) {
  const profile = audienceProfiles[audience];
  const lowerMessage = message.toLowerCase();
  const findings = [];

  profile.rules.forEach((rule) => {
    let fromIndex = 0;

    while (fromIndex < lowerMessage.length) {
      const foundAt = lowerMessage.indexOf(rule.phrase.toLowerCase(), fromIndex);

      if (foundAt === -1) {
        break;
      }

      findings.push({
        ...rule,
        start: foundAt,
        end: foundAt + rule.phrase.length,
        matchedText: message.slice(foundAt, foundAt + rule.phrase.length)
      });

      fromIndex = foundAt + rule.phrase.length;
    }
  });

  return sortMatches(findings);
}

function buildHighlightedMessage(message, findings) {
  if (!findings.length) {
    return `<div class="empty-state">No risky phrases were detected for this audience. The draft is already well aligned.</div>`;
  }

  let cursor = 0;
  let markup = "";

  findings.forEach((finding) => {
    if (finding.start < cursor) {
      return;
    }

    markup += escapeHtml(message.slice(cursor, finding.start));
    markup += `<span class="highlight ${finding.severity}">${escapeHtml(finding.matchedText)}</span>`;
    cursor = finding.end;
  });

  markup += escapeHtml(message.slice(cursor));
  return markup;
}

function rewriteMessage(message, findings) {
  let rewritten = message;

  findings
    .slice()
    .sort((left, right) => right.start - left.start)
    .forEach((finding) => {
      rewritten = `${rewritten.slice(0, finding.start)}${finding.rewrite}${rewritten.slice(finding.end)}`;
    });

  if (!rewritten.toLowerCase().includes("thank")) {
    rewritten = `${rewritten}\n\nThank you for your support.`;
  }

  return rewritten;
}

function getOverallRisk(findings) {
  if (!findings.length) {
    return "low";
  }

  return findings.reduce((highest, finding) => {
    return severityRank[finding.severity] > severityRank[highest] ? finding.severity : highest;
  }, "low");
}

function getReadiness(findings, audience) {
  const profile = audienceProfiles[audience];
  const riskScore = findings.reduce((sum, finding) => sum + severityRank[finding.severity], 0);
  return riskScore <= profile.readinessThreshold;
}

function renderIssues(findings) {
  if (!findings.length) {
    issuesList.innerHTML = `<div class="empty-state">No flagged phrases for this audience profile.</div>`;
    return;
  }

  issuesList.innerHTML = findings
    .map((finding, index) => `
      <article class="issue-item${index === selectedIssueIndex ? " active" : ""}" data-index="${index}">
        <div class="issue-topline">
          <strong>${escapeHtml(finding.matchedText)}</strong>
          <span class="issue-badge ${finding.severity}">${severityLabels[finding.severity]}</span>
        </div>
        <p>${escapeHtml(finding.category)}</p>
      </article>
    `)
    .join("");

  issuesList.querySelectorAll(".issue-item").forEach((node) => {
    node.addEventListener("click", () => {
      selectedIssueIndex = Number(node.dataset.index);
      renderAnalysis(currentResult);
    });
  });
}

function renderExplanation(findings, audience, context) {
  if (!findings.length) {
    explanationPanel.innerHTML = `
      <div class="empty-state">
        Message looks appropriate for ${audienceProfiles[audience].label.toLowerCase()} in a ${context.toLowerCase()} context.
      </div>
    `;
    return;
  }

  const finding = findings[selectedIssueIndex] ?? findings[0];
  explanationPanel.innerHTML = `
    <section class="explanation-section">
      <span class="explanation-label">Risky phrase</span>
      <strong>${escapeHtml(finding.matchedText)}</strong>
    </section>
    <section class="explanation-section">
      <span class="explanation-label">Why it may be misunderstood</span>
      <p>${escapeHtml(finding.concern)}</p>
    </section>
    <section class="explanation-section">
      <span class="explanation-label">Cultural note</span>
      <p>${escapeHtml(finding.culturalNote)}</p>
    </section>
    <section class="explanation-section">
      <span class="explanation-label">Recommended rewrite</span>
      <p>${escapeHtml(finding.rewrite)}</p>
    </section>
  `;
}

function updateSummary(audience, context, findings) {
  const overallRisk = getOverallRisk(findings);
  const isReady = getReadiness(findings, audience);

  document.getElementById("summary-audience").textContent = audienceProfiles[audience].label;
  document.getElementById("summary-context").textContent = contextSelect.selectedOptions[0].textContent;
  document.getElementById("summary-issues").textContent = String(findings.length);
  document.getElementById("summary-risk").textContent = severityLabels[overallRisk];
  document.getElementById("summary-ready").textContent = isReady ? "Ready to send" : "Needs review";
  detectedCountPill.textContent = `${findings.length} finding${findings.length === 1 ? "" : "s"}`;
  readyIndicator.textContent = isReady ? "Ready to Send" : "Needs Review";
  readyIndicator.classList.toggle("is-ready", isReady);
}

function renderAnalysis(result) {
  const { audience, context, message, findings, rewritten } = result;
  highlightedMessage.innerHTML = buildHighlightedMessage(message, findings);
  renderIssues(findings);
  renderExplanation(findings, audience, context);
  rewrittenMessage.textContent = rewritten;
  updateSummary(audience, context, findings);
}

function analyzeMessage(event) {
  if (event) {
    event.preventDefault();
  }

  const message = messageInput.value.trim();
  const audience = audienceSelect.value;
  const context = contextSelect.selectedOptions[0].textContent;
  const findings = detectIssues(message, audience);
  const rewritten = rewriteMessage(message, findings);

  selectedIssueIndex = 0;
  currentResult = { audience, context, message, findings, rewritten };
  renderAnalysis(currentResult);
}

async function copyRewrite() {
  if (!currentResult) {
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(currentResult.rewritten);
    } else {
      const helper = document.createElement("textarea");
      helper.value = currentResult.rewritten;
      helper.setAttribute("readonly", "");
      helper.style.position = "absolute";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
    }
  } catch (error) {
    copyButton.textContent = "Copy failed";
    setTimeout(() => {
      copyButton.textContent = "Copy Rewrite";
    }, 1400);
    return;
  }

  const originalText = copyButton.textContent;
  copyButton.textContent = "Copied";
  setTimeout(() => {
    copyButton.textContent = originalText;
  }, 1200);
}

form.addEventListener("submit", analyzeMessage);
copyButton.addEventListener("click", copyRewrite);

analyzeMessage();
