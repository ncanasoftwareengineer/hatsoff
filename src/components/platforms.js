export const platformDirectoryBrand = {
    name: "GoNotB",
    logo: "./src/images/logo.webp",
    logoAlt: "GoNotB logo",
};

export const platforms = [
    {
        name: "HeriCyber",
        url: "https://hericyber.co.ke/",
        logo: "./src/images/hericyber-logo.png",
        logoAlt: "HeriCyber logo",
        category: "Online cyber services and digital assistance",
        headline: "Your Digital Tasks, Made Easier.",
        description: "HeriCyber offers a starting point for campus and everyday digital tasks, including document formatting and printing, online applications, CVs, websites, and computer services. Explore the available services to find support that fits your task.",
        benefits: [
            "Explore document, printing, online application, CV, website, and computer services.",
            "Review the available support before deciding what help to request.",
        ],
        audience: "Students and others seeking help with online tasks, applications, documents, or computer services.",
        accountRequirement: "No account needed to explore",
        accountExplanation: "Browse the public service information freely. Check HeriCyber's current instructions for any details needed when submitting a request.",
        cta: "Explore HeriCyber",
    },
    {
        name: "SCC Prayer Companion",
        url: "https://scc-prayer-companion.netlify.app/",
        logo: "./src/images/scc-prayer-companion-mark.png",
        logoAlt: "SCC Prayer Companion logo",
        category: "Catholic Small Christian Community prayer coordination",
        headline: "Strengthen Your Community Through Prayer.",
        description: "SCC Prayer Companion helps Catholic Small Christian Communities organize weekly prayer intentions and private prayer assignments within their parish, supporting a more structured way to remember one another in prayer.",
        benefits: [
            "Coordinate weekly prayer intentions within a community.",
            "Organize prayer assignments through the community's approved workflow.",
        ],
        audience: "Catholic Small Christian Communities, their leaders, parish teams, and participating members.",
        accountRequirement: "Account and membership approval required",
        accountExplanation: "To participate, sign in or create an account, use an invitation code to request to join an SCC, and wait for its leader to approve the request. An account alone does not grant community membership.",
        cta: "Discover SCC Prayer Companion",
    },
];

export function renderPlatformCards() {
    return platforms.map((platform) => `
        <article class="platform-card">
            <div>
                <p class="platform-card-category">${platform.category}</p>
                <div class="platform-card-identity">
                    ${platform.logo
                        ? `<img class="platform-card-logo" src="${platform.logo}" alt="${platform.logoAlt}" loading="lazy" />`
                        : `<span class="platform-card-logo platform-card-logo-mark" role="img" aria-label="${platform.logoAlt}">${platform.logoMark}</span>`
                    }
                    <h3 class="platform-card-title">${platform.name}</h3>
                </div>
                <h4 class="platform-card-headline">${platform.headline}</h4>
                <p class="platform-card-description">${platform.description}</p>
                <h4 class="platform-card-detail-heading">What you can do</h4>
                <ul class="platform-card-benefits">
                    ${platform.benefits.map((benefit) => `<li>${benefit}</li>`).join("")}
                </ul>
                <p class="platform-card-audience"><strong>For:</strong> ${platform.audience}</p>
                <div class="platform-card-account">
                    <p class="platform-card-account-label">${platform.accountRequirement}</p>
                    <p class="platform-card-account-explanation">${platform.accountExplanation}</p>
                </div>
            </div>
            <a class="platform-card-link" href="${platform.url}">
                ${platform.cta}
                <span aria-hidden="true">→</span>
            </a>
        </article>
    `).join("");
}

export function renderPlatformDirectoryBrand() {
    return `
        <img
            class="platform-directory-logo"
            src="${platformDirectoryBrand.logo}"
            alt="${platformDirectoryBrand.logoAlt}"
            loading="lazy"
        />
    `;
}
