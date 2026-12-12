const body = document.body;
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelector("[data-nav-links]");

const storageKeys = {
  stories: "gtl-stories",
  relates: "gtl-relates",
};

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

navToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  body.classList.toggle("nav-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

document.querySelector("[data-new-tip]")?.addEventListener("click", () => {
  const tips = [
    'Read one familiar story in any language and ask, "What part did you like best?"',
    "Ask your child to teach you one word from a language they hear or use.",
    "Sing a repeated song and clap the syllables together.",
    "Tell a family memory and invite your child to add details.",
    "Point to labels, signs, or book titles and talk about the sounds you hear.",
  ];
  const tip = document.querySelector("#daily-tip");
  if (!tip) return;
  const next = tips[(tips.indexOf(tip.textContent) + 1) % tips.length] || tips[0];
  tip.textContent = next;
});

const stepOutput = document.querySelector("[data-step-output]");
const stepData = {
  sound: {
    number: "01",
    title: "Hear the Sounds",
    copy: "Rhymes, songs, syllables, and oral language help children hear the differences between sounds.",
  },
  letters: {
    number: "02",
    title: "Match Sounds to Letters",
    copy: "Clear, systematic instruction helps children see how sounds are represented in print.",
  },
  words: {
    number: "03",
    title: "Build Words",
    copy: "Children use sound-letter knowledge, vocabulary, and practice to read words with confidence.",
  },
  meaning: {
    number: "04",
    title: "Make Meaning",
    copy: "Reading becomes powerful when children connect words to stories, ideas, and real life.",
  },
};

document.querySelectorAll("[data-step]").forEach((button) => {
  button.addEventListener("click", () => {
    const item = stepData[button.dataset.step];
    if (!item || !stepOutput) return;
    document.querySelectorAll("[data-step]").forEach((step) => step.classList.toggle("is-active", step === button));
    stepOutput.innerHTML = `<span class="card-number">${item.number}</span><h3>${item.title}</h3><p>${item.copy}</p>`;
  });
});

const starterStories = [
  {
    id: "starter-home-language",
    example: true,
    topic: "Home Language",
    text: "My child sometimes answers in English but tells stories in our home language. I am learning that both languages are part of how they think.",
    author: "Anonymous Parent",
  },
  {
    id: "starter-confidence",
    example: true,
    topic: "Confidence",
    text: "I used to worry that my accent would affect my child. Now I understand that speaking with them in the language I know best still helps them grow.",
    author: "Anonymous Caregiver",
  },
  {
    id: "starter-reading",
    example: true,
    topic: "Reading",
    text: "We started reading bedtime stories in our home language. My child became more excited to talk about the story afterward.",
    author: "Anonymous Family Member",
  },
];

function getStories() {
  return [...readJSON(storageKeys.stories, []), ...starterStories];
}

function getRelates() {
  return readJSON(storageKeys.relates, {});
}

function renderStories() {
  const wall = document.querySelector("[data-story-wall]");
  const template = document.querySelector("[data-story-template]");
  if (!wall || !template) return;
  const relates = getRelates();
  wall.innerHTML = "";
  getStories()
    .forEach((story) => {
      const node = template.content.firstElementChild.cloneNode(true);
      const image = node.querySelector("img");
      if (story.image) {
        image.src = story.image;
        image.hidden = false;
        image.alt = `Image shared with a ${story.topic} story`;
      }
      node.querySelector(".mini-label").textContent = story.topic;
      node.querySelector(".story-text").textContent = `“${story.text}”`;
      const cardLabel = story.example ? "Fictional example" : "Local preview";
      node.querySelector(".story-author").textContent = `${cardLabel} · ${story.author || "Anonymous Parent"}`;
      const relateButton = node.querySelector(".relate-button");
      relateButton.querySelector("span").textContent = relates[story.id] || 0;
      relateButton.addEventListener("click", () => {
        relates[story.id] = (relates[story.id] || 0) + 1;
        writeJSON(storageKeys.relates, relates);
        relateButton.querySelector("span").textContent = relates[story.id];
      });
      wall.appendChild(node);
    });
}

function showToast() {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return;
  toast.classList.add("is-visible");
  window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

document.querySelector("[data-story-form]")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const file = data.get("image");
  let image = "";
  if (file && file.size) {
    image = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }
  const story = {
    id: `story-${Date.now()}`,
    example: false,
    topic: data.get("topic"),
    text: String(data.get("story")).trim(),
    author: String(data.get("name")).trim() || `Anonymous ${data.get("role")?.toString().replace(/s$/, "") || "Parent"}`,
    image,
  };
  const stories = readJSON(storageKeys.stories, []);
  stories.unshift(story);
  writeJSON(storageKeys.stories, stories);
  form.reset();
  renderStories();
  showToast();
});

renderStories();
