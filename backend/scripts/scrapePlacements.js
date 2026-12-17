import axios from "axios";
import { parse } from "parse5";

const SOURCE_URL =
  "https://www.brainwareuniversity.ac.in/degree-programmes/bca-mca-combo.php";

const getText = (node) => {
  if (node.nodeName === "#text") {
    return node.value || "";
  }

  if (["script", "style", "noscript"].includes(node.nodeName)) {
    return "";
  }

  return (node.childNodes || [])
    .map(getText)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
};

const extractHeadings = (node, headings = []) => {
  if (["h1", "h2", "h3", "h4"].includes(node.nodeName)) {
    headings.push({
      tag: node.nodeName,
      text: getText(node),
    });
  }

  for (const child of node.childNodes || []) {
    extractHeadings(child, headings);
  }

  return headings;
};

const scrapePlacements = async () => {
  try {
    console.log("Fetching university placement information...");

    const { data } = await axios.get(SOURCE_URL, {
      timeout: 15000,
      maxContentLength: 5 * 1024 * 1024,
      headers: {
        "User-Agent": "CampusBot-AcademicProject/1.0",
      },
    });

    const document = parse(data);

    const headings = extractHeadings(document);

    const startIndex = headings.findIndex((heading) =>
      /brainware placement highlights/i.test(heading.text)
    );

    if (startIndex === -1) {
      throw new Error("Placement section not found");
    }

    const highlights = [];

    for (let i = startIndex + 1; i < headings.length; i++) {
      const heading = headings[i];

      if (["h1", "h2"].includes(heading.tag)) {
        break;
      }

      if (heading.text) {
        highlights.push(heading.text);
      }
    }

    if (!highlights.length) {
      throw new Error("No placement highlights extracted");
    }

    const result = {
      section: "Placements",
      title: "University Placement Highlights",
      content: highlights.join("\n"),
      sourceUrl: SOURCE_URL,
      scrapedAt: new Date().toISOString(),
    };

    console.log("\nPlacement information extracted\n");

    console.table(
      highlights.map((text, index) => ({
        id: index + 1,
        information: text,
      }))
    );

    console.log("\nKnowledge base preview:\n");

    console.log(JSON.stringify(result, null, 2));

    return result;
  } catch (error) {
    console.error("Scraping failed:", error.message);

    process.exitCode = 1;
  }
};

scrapePlacements();
