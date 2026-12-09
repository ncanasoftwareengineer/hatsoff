import assert from "node:assert/strict";
import {
    platformDirectoryBrand,
    platforms,
    renderPlatformCards,
} from "../src/components/platforms.js";

assert.deepEqual(
    platforms.map(({ name, url }) => ({ name, url })),
    [
        { name: "HeriCyber", url: "https://hericyber.co.ke/" },
        {
            name: "SCC Prayer Companion",
            url: "https://scc-prayer-companion.netlify.app/",
        },
    ],
    "platform profiles should use the approved names and destinations"
);

assert.equal(platformDirectoryBrand.logo, "./src/images/logo.webp");
assert.equal(platforms[0].logo, "./src/images/hericyber-logo.png");
assert.equal(platforms[0].logoAlt, "HeriCyber logo");
assert.equal(platforms[1].logo, "./src/images/scc-prayer-companion-mark.png");
assert.equal(platforms[1].logoAlt, "SCC Prayer Companion logo");

for (const platform of platforms) {
    assert.ok(platform.category);
    assert.ok(platform.headline);
    assert.ok(platform.description);
    assert.ok(platform.benefits.length >= 2);
    assert.ok(platform.audience);
    assert.ok(platform.accountRequirement);
    assert.ok(platform.accountExplanation);
    assert.ok(platform.cta);
}

const cards = renderPlatformCards();
assert.equal((cards.match(/class="platform-card"/g) || []).length, 2);
assert.match(cards, /No account needed to explore/);
assert.match(cards, /Account and membership approval required/);
assert.match(cards, /leader to approve the request/);
assert.match(cards, /alt="HeriCyber logo"/);
assert.match(cards, /alt="SCC Prayer Companion logo"/);
assert.doesNotMatch(cards, /target="_blank"/);

console.log("Platform directory content test passed");
