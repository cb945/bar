(function () {
  const RESULTS_SORT_AtoZ = true;
  const RESULTS_SORT_FAILtoPASS = true;
  const STATUS_IS_OPENED = {
    crash: true,
    fail: true,
    check: true,
    pass: false
  };

  let selectedTests = [
    /* 1012 */ "imagesMissingAlt",
    /* 1013 */ "imagesEmptyAlt",
    /* 1031 */ "checkHeadings",
    /* 1411 */ "checkIds",
    /* 1411 */ "checkDuplicateAttributes",
    /* 1241 */ "checkLandmarks",
    /* 1311 */ "pruefeLangAttribut",
    /* 1332 */ "pruefeFormularBeschriftungen",
    /* 2143 */ "pruefeTextKontrast"
  ];

  if (RESULTS_SORT_AtoZ) selectedTests = selectedTests.sort();

  const tests = {
    imagesMissingAlt() {
      const images = [...__bar_all("img")];
      const missingAlt = images.filter(img => !img.hasAttribute("alt"));

      return {
        id: 'R1012',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-1-1b-alternativtexte-fuer-grafiken-und-objekte', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.1.1.1b', 'Alternativtexte für Grafiken und Objekte'],
        title: "<i class='ti ti-photo-x'></i> Bilder ohne Alt-Tag",
        status: missingAlt.length === 0 ? "pass" : "fail",
        content: missingAlt.length === 0
          ? "Alle Bilder haben ein vorhandenes <code>alt</code>-Attribut."
          : `
            <p><strong>${missingAlt.length}</strong> Bild(er) besitzen kein <code>alt</code>-Attribut.</p>
            <ol>
              ${missingAlt.slice(0, 15).map((img, i) => `
                <li>Element: <code>${__bar_escapeHtml(img.outerHTML.slice(0, 200))}</code><br>
                Quelle: <a href="${__bar_escapeHtml(img.src)}" target="_blank">${__bar_escapeHtml(img.src.slice(0, 200))}</a><br>
                Position: <code>${getDomPath(img)}</code>${img.hasAttribute('src') ? `<br>
                <img src="${img.src}" height="100">` : ''}</li>
              `).join("")}
            </ol>
            ${missingAlt.length > 15 ? "<p>Es werden nur die ersten 15 Probleme angezeigt.</p>" : ""}
          `
      };
    },

    imagesEmptyAlt() {
      const images = [...__bar_all("img")];
      const emptyAltImages = images.filter(img => img.hasAttribute("alt") && img.getAttribute("alt").trim() === "");

      return {
        id: 'R1013',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-1-1c-leere-alt-attribute-fuer-layoutgrafiken', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.1.1.1c', 'Leere alt-Attribute für Layoutgrafiken'],
        title: "<i class='ti ti-photo-question'></i> Bilder mit leerem Alt-Tag",
        status: emptyAltImages.length === 0 ? "pass" : "check",
        content: emptyAltImages.length === 0
          ? "<p>Alle Alt-Texte in Bildern sind befüllt.</p>"
          : `
            <p><strong>${emptyAltImages.length}</strong> ${emptyAltImages.length == 1 ? 'Bild hat' : 'Bilder haben'} einen leeren <code>alt</code>-Tag. ${emptyAltImages.length == 1 ? 'Dieses Bild darf' : 'Diese Bilder dürfen'} daher <strong>keinen wichtigen Informationsgehalt</strong> besitzen, da diese${emptyAltImages.length == 1 ? 's' : ''} als Schmuckbild${emptyAltImages.length == 1 ? '' : 'er'} interpretiert ${emptyAltImages.length == 1 ? 'wird' : 'werden'}.<br>Bitte kontrolliere, ob das so korrekt ist.</p>
            <ol>
              ${emptyAltImages.slice(0, 15).map((img, i) => `
                <li>Quelle: <a href="${__bar_escapeHtml(img.src)}" target="_blank">${__bar_escapeHtml(img.src.slice(0, 200))}</a><br>
                Element: <code>${__bar_escapeHtml(img.outerHTML.slice(0, 200))}</code><br>
                Position: <code>${getDomPath(img)}</code>${img.hasAttribute('src') ? `<br>
                <img src="${img.src}" height="100">` : ''}</li>
              `).join("")}
            </ol>
            ${emptyAltImages.length > 15 ? "<p>Es werden nur die ersten 15 Probleme angezeigt.</p>" : ""}
          `
      };
    },

    checkHeadings() {
      const headings = [...__bar_all("h1, h2, h3, h4, h5, h6")];
      const jumps = [];

      if (headings.length <= 0) {
        return {
          id: 'R1031',
          reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-1a-html-strukturelemente-fuer-ueberschriften', 'Prüfschritt aufrufen'],
          reqInfo: ['Prüfschritt 9.1.3.1a', 'HTML-Strukturelemente für Überschriften'],
          title: "<i class='ti ti-h-3'></i> Sprünge in Überschriften",
          status: "check",
          content: `<p>Es wurden keine Überschriften oder ähnliche Elemente auf der Seite gefunden. Sollte es sich um eine inhaltsreiche Seite handeln, sollte dies vermieden werden.</p>`
        };
      }

      const head1s = [...__bar_all('h1')];
      let h1res = ['check', 'Es wurden keine H1 Überschriften auf der Seite gefunden. Dies verstößt nicht gegen die WCAG Richtlinien, ist aber auch nicht ideal oder empfohlen; vor allem, da andere Überschriften auf der Seite existieren.'];
      if (head1s.length == 1) h1res = ['pass', `Es wurde eine H1 Überschrift auf der Seite gefunden: <strong>${head1s[0].textContent}</strong>. Dies bildet das übliche Verhalten von Webseiten ab.`];
      if (head1s.length > 1) h1res = ['check', 'Es wurde mehr als eine H1 Überschrift auf der Seite gefunden. Dies verstößt nicht gegen die WCAG-Richtlinien, doch ist eine Seite mit nur einer H1 Überschrift häufig einfacher zu verstehen.'];

      for (let i = 1; i < headings.length; i++) {
        const previous = headings[i - 1];
        const current = headings[i];

        const previousLevel = Number(previous.tagName.substring(1));
        const currentLevel = Number(current.tagName.substring(1));

        if (currentLevel > previousLevel + 1) {
          jumps.push({
            from: previous,
            to: current,
            fromLevel: previousLevel,
            toLevel: currentLevel
          });
        }
      }

      let prevHLevel = +headings[0].tagName.substring(1);
      let headingList_content = (headings.length === 0)
          ? "<p>Keine Überschriften auf der Seite gefunden.</p>"
          : `
            <p><strong>${headings.length}</strong> Überschriften gefunden.</p>
            <ol>
              ${headings.map((el, i) => {
                const level = parseInt(el.tagName.substring(1), 10);
                const text = (el.textContent || "").trim() || "(no text)";
                const indent = (level - 1) * 16;
                const isJump = (level > (prevHLevel + 1));
                prevHLevel = level;

                return `
                  <li style="margin-left:${indent}px" ${isJump ? 'class="highlight-temp"' : ''}>
                    <strong>&lt;h${level}&gt;</strong> ${__bar_escapeHtml(text)}
                  </li>
                `;
              }).join("")}
            </ol>
          `;

      let headingJumps_content = (jumps.length === 0)
          ? "<p>Keine Sprünge in Überschriften gefunden.</p>"
          : `
            <p><strong>${jumps.length}</strong> Sprünge in Überschriften gefunden.</p>
            <ol>
              ${jumps.slice(0, 15).map((jump, i) => `
                <li>
                  <strong>Sprung von &lt;h${jump.fromLevel}&gt; zu &lt;h${jump.toLevel}&gt;</strong><br>
                  <strong>"${__bar_escapeHtml((jump.from.textContent || "").trim() || "[ohne Text]")}"</strong> zu <strong>"${__bar_escapeHtml((jump.to.textContent || "").trim() || "[ohne Text]")}"</strong><br>
                  Position: <code>${__bar_escapeHtml(getDomPath(jump.to))}</code>
                  <details class="clone">
                    <summary><p class="toggleText">Element anzeigen</p></summary>
                    <div class="inline-content details-content">
                      <div class="clonedElement">${cloneEl(jump.to)}</div>
                    </div>
                  </details>
                </li>
              `).join("")}
            </ol>
            ${jumps.length > 15 ? "<p>Es werden nur die ersten 15 Probleme angezeigt.</p>" : ""}
          `;

      const invalidHeadings = [...document.querySelectorAll('*')]
        .filter(el => /^h\d+$/i.test(el.tagName))
        .filter(el => {
          const level = Number(el.tagName.slice(1));
          return level < 1 || level > 6;
        });

      let invalidHeadings_content = (invalidHeadings.length === 0)
          ? ''
          : `
            <p><strong>${invalidHeadings.length}</strong> invalide Überschriften gefunden.</p>
            <ol>
              ${invalidHeadings.slice(0, 15).map((el, i) => `
                <li>
                  <strong>Ungültiges Element: &lt;${el.tagName.toLowerCase()}&gt;</strong><br>
                  <strong>"${el.textContent}"</strong><br>
                  Position: <code>${__bar_escapeHtml(getDomPath(el))}</code>
                  <details class="clone">
                    <summary><p class="toggleText">Element anzeigen</p></summary>
                    <div class="inline-content details-content">
                      <div class="clonedElement">${cloneEl(el)}</div>
                    </div>
                  </details>
                </li>
              `).join("")}
            </ol>
            ${invalidHeadings.length > 15 ? "<p>Es werden nur die ersten 15 Probleme angezeigt.</p>" : ""}
          `;

      let resStatus = jumps.length === 0 ? (headings.length === 0 ? "check" : "pass") : "fail"; //maybe the headings.length fork is obsolete but oh well
      if (resStatus == 'pass') resStatus = h1res[0]; //set status to "h1 check status" if "heading jumps check" passed

      return {
        id: 'R1031',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-1a-html-strukturelemente-fuer-ueberschriften', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.1.3.1a', 'HTML-Strukturelemente für Überschriften'],
        title: "<i class='ti ti-h-3'></i> Sprünge in Überschriften",
        status: resStatus,
        content: `<p>${h1res[1]}</p>
        ${invalidHeadings_content}
        ${headingJumps_content}
          <details>
            <summary><p class="toggleText">Alle ${headings.length} Überschriften anzeigen</code></p></summary>
            ${headingList_content}
          </details>
        `
      };
    },

    checkIds() {
      const visible = (el) => {
        if (!el || !el.isConnected) return false;
        if (el.hidden || el.getAttribute("aria-hidden") === "true") return false;

        const style = window.getComputedStyle(el);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.opacity === "0"
        ) {
          return false;
        }

        if (!el.offsetParent && style.position !== "fixed") return false;

        return true;
      };

      const elementsWithId = Array.from(__bar_all("[id]")).filter(visible);

      const idMap = new Map();
      const emptyElements = [];

      elementsWithId.forEach((el) => {
        const id = el.getAttribute("id") || "";

        if (!id.trim()) {
          emptyElements.push(el);
          return;
        }

        if (!idMap.has(id)) {
          idMap.set(id, []);
        }

        idMap.get(id).push(el);
      });

      const duplicateIds = Array.from(idMap.entries())
        .filter(([, elements]) => elements.length > 1);

      const issueCount = duplicateIds.length + emptyElements.length;

      let status = "pass";
      if (issueCount > 0) status = "fail";

      let content = "<p>Keine Probleme mit IDs gefunden.</p>";

      if (issueCount > 0) {
        content = "";
        content += `<p>Doppelte IDs: <strong>${duplicateIds.length}</strong><br>
        Leere IDs: <strong>${emptyElements.length}</strong></p>`;

        if (duplicateIds.length > 0) {
          content += duplicateIds.map(([key, elements]) => {
            return `
              <h4>Doppelte IDs: <code>#${key}</code></h4>
              <p>Es wurden ${elements.length} Elemente mit der gesetzten ID <code>#${key}</code> gefunden.</p>
              <details class="clone">
                <summary><p class="toggleText">Elemente anzeigen</p></summary>
                <div class="inline-content details-content">
                  ${elements.map(el => `
                    <div class="clonedElement">${cloneEl(el)}</div>
                  `).join("")}
                </div>
              </details>
            `;
          }).join("");
        }

        if (emptyElements.length > 0) {
          content += `
            <h4>Leere IDs</h4>
            <details class="clone">
              <summary><p class="toggleText">Elemente anzeigen</p></summary>
              <div class="inline-content details-content">
                ${emptyElements.map(el => `
                  <div class="clonedElement">${cloneEl(el)}</div>
                `).join("")}
              </div>
            </details>
          `;
        }
      }

      return {
        id: 'R1411',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-4-1-1-korrekte-syntax', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.4.1.1', 'Korrekte Syntax'],
        title: "<i class='ti ti-hash'></i> Elemente IDs",
        status,
        content
      };
    },

    checkDuplicateAttributes() {
      const visible = (el) => {
        if (!el || !el.isConnected) return false;
        if (el.hidden || el.getAttribute("aria-hidden") === "true") return false;

        const style = window.getComputedStyle(el);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.opacity === "0"
        ) {
          return false;
        }

        if (!el.offsetParent && style.position !== "fixed") return false;

        return true;
      };

      const allVisibleElements = Array.from(__bar_all("*")).filter(visible);
      const affectedElements = [];

      allVisibleElements.forEach((el) => {
        const names = Array.from(el.attributes).map((attr) => attr.name.toLowerCase());
        const counts = new Map();

        names.forEach((name) => {
          counts.set(name, (counts.get(name) || 0) + 1);
        });

        const duplicates = Array.from(counts.entries()).filter(([, count]) => count > 1);

        if (duplicates.length > 0) {
          affectedElements.push(el);
        }
      });

      let status = "pass";
      if (affectedElements.length > 0) status = "fail";

      let content = "<p>Keine doppelten Attribute gefunden.</p>";

      if (affectedElements.length > 0) {
        content = `<p>Elemente mit doppelten Attributen gefunden: ${affectedElements.length}.</p>`;
      }

      return {
        id: 'R1411',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-4-1-1-korrekte-syntax', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.4.1.1', 'Korrekte Syntax'],
        title: "<i class='ti ti-tags'></i> Doppelte Attribute",
        status,
        content
      };
    },

    checkLandmarks() {
      const LANDMARK_SELECTORS = {
        header: 'header:not([role]), [role="banner"]',
        nav: 'nav:not([role]), [role="navigation"]',
        main: 'main:not([role]), [role="main"]',
        aside: 'aside:not([role]), [role="complementary"]',
        footer: 'footer:not([role]), [role="contentinfo"]'
      };

      function __bar_escapeHtml(value) {
        return String(value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      }

      function isHiddenFromAT(el) {
        return el.hidden || el.getAttribute("aria-hidden") === "true";
      }

      function isVisible(el) {
        if (!el || isHiddenFromAT(el)) return false;

        const style = window.getComputedStyle(el);

        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.visibility === "collapse"
        ) {
          return false;
        }

        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }

      function isPageLevelHeaderOrFooter(el) {
        if (!el) return false;

        return !el.closest("article, aside, main, nav, section");
      }

      function getAccessibleName(el) {
        const ariaLabel = el.getAttribute("aria-label");
        if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();

        const labelledBy = el.getAttribute("aria-labelledby");
        if (labelledBy) {
          const text = labelledBy
            .split(/\s+/)
            .map((id) => __bar_g(id))
            .filter(Boolean)
            .map((node) => (node.textContent || "").trim())
            .filter(Boolean)
            .join(" ");

          if (text) return text;
        }

        return "";
      }

      function getLandmarkElements(type) {
        const elements = Array.from(__bar_all(LANDMARK_SELECTORS[type]));

        if (type === "header" || type === "footer") {
          return elements.filter((el) => {
            const explicitRole = el.getAttribute("role");
            if (explicitRole === "banner" || explicitRole === "contentinfo") {
              return true;
            }

            return isPageLevelHeaderOrFooter(el);
          });
        }

        return elements;
      }

      function hasFocusableTarget(el) {
        if (!el) return false;

        const tag = el.tagName.toLowerCase();
        const tabindex = el.getAttribute("tabindex");

        return (
          ["a", "button", "input", "select", "textarea"].includes(tag) ||
          tabindex !== null
        );
      }

      function getSkipLinks() {
        const links = Array.from(__bar_all('a[href^="#"]'));

        return links
          .map((link) => {
            const href = link.getAttribute("href");
            const id = href && href.length > 1 ? decodeURIComponent(href.slice(1)) : "";
            const target = id ? __bar_g(id) : null;
            const text = (link.textContent || "").trim();

            const looksLikeSkipLink =
              /skip|spring|springen|direkt|inhalt|content|hauptinhalt|main/i.test(text) ||
              /content|main|hauptinhalt|inhalt/i.test(id);

            return {
              link,
              text,
              href,
              target,
              targetVisible: target ? isVisible(target) : false,
              targetFocusable: target ? hasFocusableTarget(target) : false,
              looksLikeSkipLink
            };
          })
          .filter((item) => item.looksLikeSkipLink);
      }

      function getFramesWithoutTitle() {
        return Array.from(__bar_all("frame, iframe"))
          .filter(isVisible)
          .filter((frame) => {
            const title = frame.getAttribute("title");
            return !title || !title.trim();
          });
      }

      const details = Object.keys(LANDMARK_SELECTORS).map((type) => {
        const elements = getLandmarkElements(type);
        const visibleElements = elements.filter(isVisible);

        return {
          type,
          count: elements.length,
          visibleCount: visibleElements.length,
          namedCount:
            type === "nav" || type === "aside"
              ? visibleElements.filter((el) => getAccessibleName(el)).length
              : null,
          elements,
          visibleElements
        };
      });

      const byType = Object.fromEntries(details.map((item) => [item.type, item]));

      const skipLinks = getSkipLinks();
      const workingSkipLinks = skipLinks.filter((item) => item.target && item.targetVisible);
      const framesWithoutTitle = getFramesWithoutTitle();

      const messages = [];
      const notes = [];

      let status = "pass";

      const mainCount = byType.main.visibleCount;
      const navCount = byType.nav.visibleCount;
      const hasWorkingSkipLink = workingSkipLinks.length > 0;
      const hasMainLandmark = mainCount === 1;
      const hasAnyBypassMechanism = hasWorkingSkipLink || hasMainLandmark;

      // Harte Probleme
      if (mainCount > 1) {
        status = "fail";
        messages.push(`Mehrere sichtbare Hauptbereiche gefunden (${mainCount}). Es sollte in der Regel genau einen <code>main</code> bzw. <code>role="main"</code> geben.`);
      }

      if (byType.main.count > 0 && mainCount === 0) {
        status = "fail";
        messages.push(`<code>main</code> bzw. <code>role="main"</code> ist vorhanden, aber nicht sichtbar oder für assistive Technologien verborgen.`);
      }

      if (!hasAnyBypassMechanism) {
        status = "fail";
        messages.push(
          `Kein verlässlicher Mechanismus zum Umgehen wiederholter Blöcke gefunden: weder funktionierender Sprunglink noch sichtbarer <code>main</code>/<code>role="main"</code>.`
        );
      }

      // Wahrscheinliche Prüfpunkte / manuelle Prüfung
      if (status !== "fail") {
        if (!hasWorkingSkipLink) {
          status = "check";
          notes.push(
            `Kein funktionierender Sprunglink zum Hauptinhalt erkannt. Mit Landmarken kann diese Anforderung zwar erfüllt sein, ein sichtbarer/fokussierbarer Skiplink sollte aber manuell geprüft werden.`
          );
        }

        if (navCount === 0) {
          status = "check";
          notes.push(
            `Keine sichtbare Navigation-Landmarke gefunden. Das ist nicht automatisch ein Fehler, wenn die Seite keine wiederkehrende Navigation hat oder ein anderer Bypass-Mechanismus vorhanden ist.`
          );
        }

        if (navCount > 1 && byType.nav.namedCount < navCount) {
          status = "check";
          notes.push(
            `Mehrere sichtbare Navigationsbereiche gefunden, aber nicht alle sind eindeutig benannt. Mehrere <code>nav</code> bzw. <code>role="navigation"</code>-Bereiche sollten unterscheidbare Namen haben.`
          );
        }

        if (byType.aside.visibleCount > 1 && byType.aside.namedCount < byType.aside.visibleCount) {
          status = "check";
          notes.push(
            `Mehrere sichtbare ergänzende Bereiche gefunden, aber nicht alle sind eindeutig benannt.`
          );
        }

        if (byType.header.visibleCount === 0) {
          notes.push(`Kein seitenweiter <code>header</code>/<code>role="banner"</code> gefunden. Nicht automatisch ein Fehler.`);
          if (status === "pass") status = "check";
        }

        if (byType.footer.visibleCount === 0) {
          notes.push(`Kein seitenweiter <code>footer</code>/<code>role="contentinfo"</code> gefunden. Nicht automatisch ein Fehler.`);
          if (status === "pass") status = "check";
        }
      }

      // Frames / iframes: eher eigener Teilaspekt
      if (framesWithoutTitle.length > 0) {
        if (status === "pass") status = "check";
        notes.push(
          `${framesWithoutTitle.length} sichtbare(s) <code>iframe</code>/<code>frame</code>-Element(e) ohne <code>title</code>-Attribut gefunden.`
        );
      }

      if (skipLinks.length > 0 && workingSkipLinks.length === 0) {
        status = "fail";
        messages.push(
          `Sprunglink-Kandidat(en) gefunden, aber kein Ziel ist vorhanden und sichtbar.`
        );
      }

      const summaryList = details
        .map((item) => {
          const label = `<code>${__bar_escapeHtml(item.type)}</code>`;
          let base = `${label}: gefunden <strong>${item.count}</strong>, sichtbar <strong>${item.visibleCount}</strong>`;

          if (item.namedCount !== null && item.visibleCount > 1) {
            base += `, benannt <strong>${item.namedCount}</strong>`;
          }

          return base;
        })
        .join("<br>");

      const skipLinkSummary =
        `Sprunglink-Kandidaten: <strong>${skipLinks.length}</strong>, funktionierend: <strong>${workingSkipLinks.length}</strong>`;

      const frameSummary =
        `Sichtbare Frames/iFrames ohne Titel: <strong>${framesWithoutTitle.length}</strong>`;

      const allMessages = [...messages, ...notes];

      let msgOutHead = "Keine Probleme";
      if (status === "check") msgOutHead = "Manuell prüfen / Anmerkungen";
      if (status === "fail") msgOutHead = "Probleme";

      const msgOutput = allMessages.length
        ? `<h4>${msgOutHead}</h4><ul>${allMessages.map((msg) => `<li>${msg}</li>`).join("")}</ul>`
        : `<p>Es wurde ein plausibler Mechanismus zum Umgehen wiederholter Blöcke gefunden.</p>`;

      return {
        id: "R1241",
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-2-4-1-bereiche-ueberspringbar', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.2.4.1', 'Bereiche überspringbar'],
        title: "<i class='ti ti-template'></i> Landmarken / Blöcke umgehen",
        status,
        content: `
          <p>${summaryList}<br>${skipLinkSummary}<br>${frameSummary}</p>
          ${msgOutput}
        `
      };
    },

    pruefeLangAttribut() {
      const htmlEl = document.documentElement;
      const hasLang = htmlEl && htmlEl.hasAttribute("lang");
      const langValue = hasLang ? String(htmlEl.getAttribute("lang") || "").trim() : "";

      let status = "pass";
      let content = "Das <code>&lt;html&gt;</code>-Element hat ein gesetztes und nicht-leeres <code>lang</code>-Attribut.";

      if (!htmlEl) {
        status = "fail";
        content = "Es konnte kein <code>&lt;html&gt;</code>-Element gefunden werden. Dies gehört zu den Grundbausteinen einer Seite und sollte immer vorhanden sein.";
      } else if (!hasLang) {
        status = "fail";
        content = `Attribut <code>lang</code> fehlt für das <code>&lt;html&gt;</code>-Element. Dies ist wichtig, damit beispielsweise Screenreader wissen, in welcher Sprache die Seite primär ist.`;
      } else if (!langValue) {
        status = "fail";
        content = `Das <code>&lt;html&gt;</code>-Element hat ein leeres <code>lang</code>-Attribut. Ein korrekt ausgefüllter Wert ist wichtig, damit beispielsweise Screenreader wissen, in welcher Sprache die Seite primär ist.`;
      }

      content = `<p>${content}</p>`;

      return {
        id: 'R1311',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-3-1-1-hauptsprache-angegeben', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.3.1.1', 'Hauptsprache angegeben'],
        title: "<i class='ti ti-language'></i> lang-Attribut prüfen",
        status,
        content
      };
    },

    pruefeFormularBeschriftungen() {
      const selector = [
        'input:not([type="hidden"]):not([type="submit"]):not([type="reset"]):not([type="button"]):not([type="image"])',
        'select',
        'textarea'
      ].join(',');

      const elements = Array.from(__bar_all(selector));

      function isElementVisible(el) {
        if (!el || !(el instanceof Element)) return false;

        const style = window.getComputedStyle(el);
        if (
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          style.visibility === 'collapse' ||
          parseFloat(style.opacity) === 0
        ) {
          return false;
        }

        if (el.hidden || el.getAttribute('aria-hidden') === 'true') {
          return false;
        }

        const rects = el.getClientRects();
        return rects.length > 0;
      }

      function isTextNodeVisible(textNode) {
        if (!textNode || !textNode.textContent || !textNode.textContent.trim()) {
          return false;
        }

        const parent = textNode.parentElement;
        if (!parent || !isElementVisible(parent)) {
          return false;
        }

        const range = document.createRange();
        range.selectNodeContents(textNode);

        const rects = range.getClientRects();
        return rects.length > 0;
      }

      function getVisibleTextFromElement(el) {
        if (!el || !isElementVisible(el)) return '';

        const walker = document.createTreeWalker(
          el,
          NodeFilter.SHOW_TEXT,
          {
            acceptNode(node) {
              return node.textContent.trim()
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT;
            }
          }
        );

        const parts = [];
        let node;

        while ((node = walker.nextNode())) {
          if (isTextNodeVisible(node)) {
            parts.push(node.textContent.trim());
          }
        }

        return parts.join(' ').replace(/\s+/g, ' ').trim();
      }

      function getLabelByFor(el) {
        if (!el.id) return null;

        const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (!label) return null;

        const text = getVisibleTextFromElement(label);
        if (!text) return null;

        return {
          type: 'label[for]',
          text,
          source: label
        };
      }

      function getWrappingLabel(el) {
        const label = el.closest('label');
        if (!label) return null;

        const text = getVisibleTextFromElement(label);
        if (!text) return null;

        return {
          type: 'wrapping label',
          text,
          source: label
        };
      }

      function getAriaLabelledby(el) {
        const value = el.getAttribute('aria-labelledby');
        if (!value) return null;

        const ids = value.trim().split(/\s+/).filter(Boolean);
        const texts = [];
        const sources = [];

        ids.forEach((id) => {
          const ref = __bar_g(id);
          if (!ref) return;

          const text = getVisibleTextFromElement(ref);
          if (!text) return;

          texts.push(text);
          sources.push(ref);
        });

        if (!texts.length) return null;

        return {
          type: 'aria-labelledby',
          text: texts.join(' ').replace(/\s+/g, ' ').trim(),
          source: sources[0]
        };
      }

      function getNearbyVisibleText(el) {
        const candidates = [];

        if (el.parentElement) candidates.push(el.parentElement);

        const prev = el.previousElementSibling;
        if (prev) candidates.push(prev);

        let current = el.parentElement;
        let depth = 0;
        while (current && depth < 2) {
          const possible = current.querySelector('legend');
          if (possible) candidates.push(possible);
          current = current.parentElement;
          depth++;
        }

        for (const candidate of candidates) {
          const text = getVisibleTextFromElement(candidate);
          if (!text) continue;

          const cleaned = text.replace(/\s+/g, ' ').trim();
          if (cleaned && cleaned.length <= 200) {
            return {
              type: 'nearby text',
              text: cleaned,
              source: candidate
            };
          }
        }

        return null;
      }

      function getVisibleLabelInfo(el) {
        return (
          getLabelByFor(el) ||
          getWrappingLabel(el) ||
          getAriaLabelledby(el) ||
          getNearbyVisibleText(el)
        );
      }

      const relevantElements = elements.filter(isElementVisible);
      const issues = [];
      const warnings = [];
      const passes = [];

      relevantElements.forEach((el) => {
        const labelInfo = getVisibleLabelInfo(el);
        const domPath = getDomPath(el);

        if (!labelInfo) {
          issues.push(`
            <li>
              <strong>Fehlende Beschriftung</strong><br>
              Keine sichtbare Beschriftung gefunden.<br>
              Position: <code>${__bar_escapeHtml(domPath)}</code><br>
              <details class="clone">
                <summary><p class="toggleText">Element anzeigen</p></summary>
                <div class="inline-content details-content">
                  <div class="clonedElement">${cloneEl(el)}</div>
                </div>
              </details>
            </li>
          `);
          return;
        }

        const hasProgrammaticAssociation =
          labelInfo.type === 'label[for]' ||
          labelInfo.type === 'wrapping label' ||
          labelInfo.type === 'aria-labelledby';

        if (!hasProgrammaticAssociation) {
          warnings.push(`
            <li>
              Beschriftung: <strong>"${__bar_escapeHtml(labelInfo.text)}"</strong><br>
              Es wurde nur sichtbarer Text in der Umgebung gefunden, aber keine eindeutige technische Zuordnung per <code>label</code> oder <code>aria-labelledby</code>.<br>
              Position: <code>${__bar_escapeHtml(domPath)}</code><br>
              <details class="clone">
                <summary><p class="toggleText">Element anzeigen</p></summary>
                <div class="inline-content details-content">
                  <div class="clonedElement">${cloneEl(el)}</div>
                </div>
              </details>
            </li>
          `);
          return;
        }

        passes.push(`<li><code>${__bar_escapeHtml(domPath)}</code></li>`);
      });

      if (!relevantElements.length) {
        return {
          id: 'R1332',
          reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-3-3-2-beschriftungen-von-formularelementen-vorhanden', 'Prüfschritt aufrufen'],
          reqInfo: ['Prüfschritt 9.3.3.2', 'Beschriftungen von Formularelementen vorhanden'],
          title: "<i class='ti ti-forms'></i> Sichtbare Beschriftungen von Formularelementen",
          status: "pass",
          content: "<p>Es wurden keine sichtbaren relevanten Formularelemente gefunden.</p>"
        };
      }

      let status = "pass";
      if (issues.length) {
        status = "fail";
      } else if (warnings.length) {
        status = "check";
      }

      const summary = `
        <p>
          Geprüfte sichtbare Formularelemente: <strong>${relevantElements.length}</strong><br>
          Mit sichtbarer und technisch zugeordneter Beschriftung: <strong>${passes.length}</strong><br>
          Manuell prüfen: <strong>${warnings.length}</strong><br>
          Ohne erkennbare sichtbare Beschriftung: <strong>${issues.length}</strong>
        </p>
      `;

      const details = `
        ${issues.length ? `<h4>Nicht bestanden</h4><ol>${issues.join('')}</ol>` : ''}
        ${warnings.length ? `<h4>Manuell prüfen</h4><ol>${warnings.join('')}</ol>` : ''}
      `;

      return {
        id: 'R1332',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-3-3-2-beschriftungen-von-formularelementen-vorhanden', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.3.3.2', 'Beschriftungen von Formularelementen vorhanden'],
        title: "<i class='ti ti-forms'></i> Sichtbare Beschriftungen von Formularelementen",
        status,
        content: summary + details
      };
    },

    pruefeTextKontrast() {
      const MIN_NORMAL_TEXT = 4.5;
      const MIN_LARGE_TEXT = 3.0;

      function parseRgb(color) {
        if (!color || color === "transparent") return null;
        const match = color.match(/rgba?\(([^)]+)\)/i);
        if (!match) return null;

        const parts = match[1].split(",").map(v => parseFloat(v.trim()));
        return {
          r: parts[0],
          g: parts[1],
          b: parts[2],
          a: parts.length >= 4 ? parts[3] : 1
        };
      }

      function blendOver(fg, bg) {
        const alpha = fg.a == null ? 1 : fg.a;
        return {
          r: fg.r * alpha + bg.r * (1 - alpha),
          g: fg.g * alpha + bg.g * (1 - alpha),
          b: fg.b * alpha + bg.b * (1 - alpha),
          a: 1
        };
      }

      function relativeLuminance(rgb) {
        function channel(v) {
          v = v / 255;
          return v <= 0.03928
            ? v / 12.92
            : Math.pow((v + 0.055) / 1.055, 2.4);
        }

        return (
          0.2126 * channel(rgb.r) +
          0.7152 * channel(rgb.g) +
          0.0722 * channel(rgb.b)
        );
      }

      function contrastRatio(color1, color2) {
        const l1 = relativeLuminance(color1);
        const l2 = relativeLuminance(color2);
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        return (lighter + 0.05) / (darker + 0.05);
      }

      function getEffectiveBackgroundColor(el) {
        let current = el;

        while (current && current !== document.documentElement) {
          const bg = parseRgb(getComputedStyle(current).backgroundColor);

          if (bg && bg.a > 0) {
            if (bg.a < 1) {
              return blendOver(bg, { r: 255, g: 255, b: 255, a: 1 });
            }
            return bg;
          }

          current = current.parentElement;
        }

        return { r: 255, g: 255, b: 255, a: 1 };
      }

      function isVisible(el) {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();

        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          parseFloat(style.opacity) > 0 &&
          rect.width > 0 &&
          rect.height > 0
        );
      }

      function hasOwnVisibleText(el) {
        return Array.from(el.childNodes)
          .filter(node => node.nodeType === Node.TEXT_NODE)
          .some(node => node.textContent.trim().length > 0);
      }

      function isLargeText(style) {
        const fontSize = parseFloat(style.fontSize);
        const fontWeight = parseInt(style.fontWeight, 10) || 400;
        return fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      }

      function rgbToHex(rgb) {
        const toHex = value =>
          Math.round(value).toString(16).padStart(2, "0").toUpperCase();

        return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
      }

      function simulateColorVisionDeficiency(rgb, type) {
        const matrices = {
          protanopia: [
            [0.567, 0.433, 0.000],
            [0.558, 0.442, 0.000],
            [0.000, 0.242, 0.758]
          ],
          deuteranopia: [
            [0.625, 0.375, 0.000],
            [0.700, 0.300, 0.000],
            [0.000, 0.300, 0.700]
          ],
          tritanopia: [
            [0.950, 0.050, 0.000],
            [0.000, 0.433, 0.567],
            [0.000, 0.475, 0.525]
          ]
        };

        const m = matrices[type];

        return {
          r: Math.min(255, Math.max(0, rgb.r * m[0][0] + rgb.g * m[0][1] + rgb.b * m[0][2])),
          g: Math.min(255, Math.max(0, rgb.r * m[1][0] + rgb.g * m[1][1] + rgb.b * m[1][2])),
          b: Math.min(255, Math.max(0, rgb.r * m[2][0] + rgb.g * m[2][1] + rgb.b * m[2][2])),
          a: 1
        };
      }

      function getColorDeficiencyResults(foreground, background) {
        return ["protanopia", "deuteranopia", "tritanopia"].map(type => {
          const simulatedFg = simulateColorVisionDeficiency(foreground, type);
          const simulatedBg = simulateColorVisionDeficiency(background, type);

          return {
            type,
            ratio: Number(contrastRatio(simulatedFg, simulatedBg).toFixed(2))
          };
        });
      }

      const candidates = Array.from(document.body.querySelectorAll("*"))
        .filter(isVisible)
        .filter(hasOwnVisibleText);

      const failures = [];
      const warnings = [];
      let checked = 0;

      candidates.forEach(el => {
        const style = getComputedStyle(el);
        const textColor = parseRgb(style.color);
        const bgColor = getEffectiveBackgroundColor(el);

        if (!textColor || !bgColor) return;

        const foreground = textColor.a < 1 ? blendOver(textColor, bgColor) : textColor;
        const ratio = Number(contrastRatio(foreground, bgColor).toFixed(2));
        const requiredRatio = isLargeText(style) ? MIN_LARGE_TEXT : MIN_NORMAL_TEXT;
        const cvdResults = getColorDeficiencyResults(foreground, bgColor);

        const passesWcag = ratio >= requiredRatio;
        const passesCvd = cvdResults.every(r => r.ratio >= requiredRatio);

        checked++;

        const item = {
          element: el,
          path: getDomPath(el),
          text: el.innerText.trim().replace(/\s+/g, " ").slice(0, 120),
          contrast: ratio,
          required: requiredRatio,
          textColor: rgbToHex(foreground),
          backgroundColor: rgbToHex(bgColor),
          cvdResults
        };

        if (!passesWcag) {
          failures.push(item);
        } else if (!passesCvd) {
          warnings.push(item);
        }
      });

      const failureHtml = failures.map(item => `<li>
          Text: <strong>${__bar_escapeHtml(item.text)}</strong><br>
          Kontrast: <div style="width: 1rem; height: 1rem; position:relative; margin: 0 0.35rem; display: inline-block; background: ${__bar_escapeHtml(item.backgroundColor)};outline: 1px solid #0008; transform: translateY(0.12rem)"><span style="color:${__bar_escapeHtml(item.textColor)};position:absolute;transform:translate(-50%,-50%);top:50%;left:50%">A</span></div><strong>${item.contrast}:1</strong>,
          erforderlich: <strong>${item.required}:1</strong><br>
          Textfarbe: <div style="width: 1rem; height: 1rem; margin: 0 0.35rem; display: inline-block; background: ${__bar_escapeHtml(item.textColor)};outline: 1px solid #0008; transform: translateY(0.12rem)"></div>${__bar_escapeHtml(item.textColor)},
          Hintergrund: <div style="width: 1rem; height: 1rem; margin: 0 0.35rem; display: inline-block; background: ${__bar_escapeHtml(item.backgroundColor)};outline: 1px solid #0008; transform: translateY(0.12rem)"></div>${__bar_escapeHtml(item.backgroundColor)}<br>
          Element: <code>${__bar_escapeHtml(getElTag(item.element))}</code><br>
          Position: <code>${__bar_escapeHtml(item.path)}</code>
          <details class="clone">
            <summary><p class="toggleText">Element anzeigen</p></summary>
            <div class="inline-content details-content">
              <div class="clonedElement">${cloneEl(item.element)}</div>
            </div>
          </details>
        </li>
      `).join("");

      const warningHtml = warnings.map(item => {
        const simulatedText = item.cvdResults
          .map(r => `${r.type}: ${r.ratio}:1`)
          .join(", ");

        return `<li>
            Text: <strong>${__bar_escapeHtml(item.text)}</strong><br>
            Erforderlicher Kontrast: <strong>${item.required}:1</strong><br>
            Simulierte Kontraste: ${__bar_escapeHtml(simulatedText)}<br>
            Hinweis: Der WCAG-Kontrast ist ausreichend, aber eine vereinfachte Farbfehlsichtigkeits-Simulation ist potenziell auffällig.<br>
            Element: <code>${__bar_escapeHtml(getElTag(item.element))}</code><br>
            Position: <code>${__bar_escapeHtml(item.path)}</code>
            <details class="clone">
              <summary><p class="toggleText">Element anzeigen</p></summary>
              <div class="inline-content details-content">
                <div class="clonedElement">${cloneEl(item.element)}</div>
              </div>
            </details>
          </li>
        `;
      }).join("");

      let status = "pass";
      let content = `
        <p>Geprüfte Textelemente: <strong>${checked}</strong></p>
        <p>Keine Kontrastprobleme gefunden.</p>
      `;

      if (warnings.length > 0) {
        status = "neutral";
        content = `
          <p>Geprüfte Textelemente: <strong>${checked}</strong></p>
          <p>Keine WCAG-Kontrastfehler gefunden, aber <strong>${warnings.length}</strong> potenziell problematische Farbkombinationen.</p>
          <ul>${warningHtml}</ul>
        `;
      }

      if (failures.length > 0) {
        status = "fail";
        content = `
          <p>Geprüfte Textelemente: <strong>${checked}</strong><br>
          Das Script prüft Kontrast rechnerisch. Ob Inhalte wirklich für alle Farbfehlsichtigkeiten verständlich sind, kann automatisiert nur angenähert werden.</p>
          <p><strong>${failures.length}</strong> Textelemente unterschreiten den erforderlichen Helligkeitskontrast.</p>
          ${warnings.length > 0 ? `<p>Zusätzlich: <strong>${warnings.length}</strong> potenziell problematische Farbkombinationen.</p>` : ""}
          <p>WCAG-Farbkontraste können mit <a href="https://tools.corvin.de/contrast/" target="_blank">diesem Werkzeug</a> auch manuell geprüft werden.</p>
          <h4>Kontrastfehler</h4>
          <ul>${failureHtml}</ul>
          ${warnings.length > 0 ? `<h4>Hinweise Farbfehlsichtigkeit</h4><ul>${warningHtml}</ul>` : ""}
        `;
      }

      return {
        id: 'R2143',
        reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-4-3-kontraste-von-texten-ausreichend', 'Prüfschritt aufrufen'],
        reqInfo: ['Prüfschritt 9.1.4.3', 'Kontraste von Texten ausreichend'],
        title: "<i class='ti ti-circle-half-2'></i> Text-Kontrast und Farbfehlsichtigkeit",
        status: status,
        content: content
      };
    },

    pruefeTextVergroesserung200() {
      const originalHtmlFontSize = document.documentElement.style.fontSize;
      const originalBodyFontSize = document.body.style.fontSize;

      const issues = [];
      const checkedElements = [];

      function isVisible(el) {
        if (!el || !(el instanceof HTMLElement)) return false;

        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();

        return (
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          style.opacity !== "0" &&
          rect.width > 0 &&
          rect.height > 0
        );
      }

      function hasMeaningfulText(el) {
        if (!el || !el.innerText) return false;

        const text = el.innerText.trim();

        return text.length > 0;
      }

      function getTextPreview(el) {
        const text = (el.innerText || "").trim().replace(/\s+/g, " ");
        return __bar_escapeHtml(text.length > 120 ? text.slice(0, 120) + "…" : text);
      }

      function pxToNumber(value) {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
      }

      function hasFixedHeight(style) {
        const height = style.height;
        const maxHeight = style.maxHeight;

        const fixedHeight =
          height &&
          height !== "auto" &&
          height !== "none" &&
          height.endsWith("px");

        const fixedMaxHeight =
          maxHeight &&
          maxHeight !== "none" &&
          maxHeight.endsWith("px");

        return fixedHeight || fixedMaxHeight;
      }

      function hasClippingOverflow(style) {
        return (
          style.overflow === "hidden" ||
          style.overflowX === "hidden" ||
          style.overflowY === "hidden" ||
          style.textOverflow === "ellipsis"
        );
      }

      function elementHasOverflow(el) {
        const tolerance = 2;

        return (
          el.scrollWidth > el.clientWidth + tolerance ||
          el.scrollHeight > el.clientHeight + tolerance
        );
      }

      function isTextLikelyCutOff(el, style) {
        if (!hasMeaningfulText(el)) return false;

        const overflow = elementHasOverflow(el);
        const clipping = hasClippingOverflow(style);
        const fixedHeight = hasFixedHeight(style);

        return overflow && (clipping || fixedHeight);
      }

      function isFontSizeAbsolutePx(style) {
        return style.fontSize && style.fontSize.endsWith("px");
      }

      function collectIssue(el, type, severity, message) {
        issues.push({
          element: el,
          type,
          severity,
          path: getDomPath(el),
          text: getTextPreview(el),
          message
        });
      }

      function scanPage(phase) {
        const elements = Array.from(document.body.querySelectorAll("*"));

        elements.forEach((el) => {
          if (!isVisible(el)) return;
          if (!hasMeaningfulText(el)) return;

          const style = window.getComputedStyle(el);

          checkedElements.push(el);

          if (isTextLikelyCutOff(el, style)) {
            collectIssue(
              el,
              "text-cut-off",
              "fail",
              `Nach Textvergrößerung auf 200% wirkt Text abgeschnitten oder nicht vollständig sichtbar.`
            );
          }

          if (hasClippingOverflow(style) && elementHasOverflow(el)) {
            collectIssue(
              el,
              "overflow-hidden",
              "fail",
              `Element hat überlaufenden Inhalt und verwendet overflow:hidden, overflow-x:hidden, overflow-y:hidden oder text-overflow:ellipsis.`
            );
          }

          if (hasFixedHeight(style) && elementHasOverflow(el)) {
            collectIssue(
              el,
              "fixed-height-overflow",
              "fail",
              `Element hat eine feste Höhe oder max-height in px, und der Inhalt läuft über.`
            );
          }

          if (
            phase === "after-resize" &&
            isFontSizeAbsolutePx(style) &&
            pxToNumber(style.fontSize) < 12
          ) {
            collectIssue(
              el,
              "very-small-text",
              "check",
              `Text ist nach der Vergrößerung weiterhin sehr klein. Prüfen, ob eigene CSS-Regeln die Skalierung verhindern.`
            );
          }
        });
      }

      function uniqueIssues(items) {
        const seen = new Set();

        return items.filter((issue) => {
          const key = issue.type + "|" + issue.path + "|" + issue.message;

          if (seen.has(key)) return false;

          seen.add(key);
          return true;
        });
      }

      try {
        // Ausgangszustand prüfen
        scanPage("before-resize");

        // Textvergrößerung simulieren
        document.documentElement.style.fontSize = "200%";
        document.body.style.fontSize = "200%";

        // Layout-Neuberechnung erzwingen
        document.body.offsetHeight;

        // Zustand nach Vergrößerung prüfen
        scanPage("after-resize");

        const finalIssues = uniqueIssues(issues);

        const failIssues = finalIssues.filter((issue) => issue.severity === "fail");
        const checkIssues = finalIssues.filter((issue) => issue.severity === "check");

        let status = "pass";

        if (failIssues.length > 0) {
          status = "fail";
        } else if (checkIssues.length > 0) {
          status = "check";
        }

        let content = "";

        if (status === "pass") {
          content = `
            <p><strong>Keine offensichtlichen Probleme gefunden.</strong></p>
            <p>Es wurden ${checkedElements.length} sichtbare Textelemente geprüft. Die Seite zeigt bei simulierter Textvergrößerung auf 200% keine klar erkennbaren abgeschnittenen oder überlaufenden Textbereiche.</p>
            <p>Hinweis: Die Prüfung ersetzt keinen manuellen Test. Bitte zusätzlich prüfen, ob alle Inhalte und Funktionen bei 200% Textgröße bedienbar bleiben.</p>
          `;
        } else {
          const maxShown = 15;

          const issueList = finalIssues.slice(0, maxShown).map((issue) => {
            return `
              <li>
                <strong>${__bar_escapeHtml(issue.severity)}: ${__bar_escapeHtml(issue.type)}</strong><br>
                ${__bar_escapeHtml(issue.message)}<br>
                Position: <code>${__bar_escapeHtml(issue.path)}</code><br>
                <em>Text:</em> ${issue.text || "<em>kein Textauszug verfügbar</em>"}
                <details class="clone">
                  <summary><p class="toggleText">Element anzeigen</p></summary>
                  <div class="inline-content details-content">
                    <div class="clonedElement">${cloneEl(issue.element)}</div>
                  </div>
                </details>
              </li>
            `;
          }).join("");

          content = `
            <p><strong>${failIssues.length}</strong> potenzielle Fehler gefunden.<br>
            <strong>${checkIssues.length}</strong> manuell zu prüfende Hinweise gefunden.</p>

            <p>Die Seite wurde mit simulierter Textvergrößerung auf 200% geprüft.<br>
            Besonders kritisch sind Elemente mit abgeschnittenem Text, fester Höhe, verstecktem Overflow oder Ellipsen.</p>
            <p>Dennoch sollte manuell geprüft werden: Sind alle Texte vollständig lesbar? Bleiben Buttons, Formulare, Navigation, etc. vollständig erreichbar und nutzbar?

            <ol>
              ${issueList}
            </ol>

            ${
              finalIssues.length > maxShown
                ? `<p>Es werden nur die ersten ${maxShown} von ${finalIssues.length} Treffern angezeigt.</p>`
                : ""
            }
          `;
        }

        return {
          id: 'R2144',
          reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-4-4-text-auf-200-vergroesserbar', 'Prüfschritt aufrufen'],
          reqInfo: ['Prüfschritt 9.1.4.4', 'Text auf 200% vergrößerbar'],
          title: "Text auf 200% vergrößerbar",
          status,
          content
        };
      } finally {
        // Originalzustand wiederherstellen
        document.documentElement.style.fontSize = originalHtmlFontSize;
        document.body.style.fontSize = originalBodyFontSize;
      }
    },

    pruefeTextabstaendeAnpassbar() {
      const TEST_CLASS = "wcag-text-spacing-test";
      const STYLE_ID = "wcag-text-spacing-test-style";

      const results = [];
      const warnings = [];
      const maxReportedItems = 30;

      function isVisible(el) {
        if (!el || !(el instanceof Element)) return false;

        const style = window.getComputedStyle(el);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.opacity === "0"
        ) {
          return false;
        }

        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }

      function hasRelevantText(el) {
        if (!el || !el.innerText) return false;

        const text = el.innerText.replace(/\s+/g, " ").trim();
        if (text.length < 2) return false;

        const tag = el.tagName.toLowerCase();

        // Elemente mit relevantem sichtbaren Text
        const textTags = [
          "p", "span", "a", "button", "label", "li", "td", "th",
          "div", "section", "article", "header", "footer", "main",
          "h1", "h2", "h3", "h4", "h5", "h6", "blockquote",
          "figcaption", "summary"
        ];

        return textTags.includes(tag);
      }

      function getTextElements() {
        return Array.from(document.body.querySelectorAll("*"))
          .filter(el => isVisible(el) && hasRelevantText(el));
      }

      function getProblemSnippet(el) {
        const text = (el.innerText || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 120);

        return `
          <li>
            <strong>${__bar_escapeHtml(getDomPath(el))}</strong><br>
            <code>${__bar_escapeHtml(text)}</code>
          </li>
        `;
      }

      function rectsOverlap(a, b) {
        return !(
          a.right <= b.left ||
          a.left >= b.right ||
          a.bottom <= b.top ||
          a.top >= b.bottom
        );
      }

      function getOriginalState(elements) {
        return elements.map(el => {
          const rect = el.getBoundingClientRect();
          return {
            el,
            rect,
            scrollWidth: el.scrollWidth,
            scrollHeight: el.scrollHeight,
            clientWidth: el.clientWidth,
            clientHeight: el.clientHeight,
            overflowX: window.getComputedStyle(el).overflowX,
            overflowY: window.getComputedStyle(el).overflowY
          };
        });
      }

      function injectTextSpacingStyles() {
        const style = document.createElement("style");
        style.id = STYLE_ID;

        /*
          WCAG 1.4.12 Text Spacing:
          - line-height: mindestens 1.5-fach
          - paragraph spacing: mindestens 2-fach der Schriftgröße
          - letter-spacing: mindestens 0.12-fach der Schriftgröße
          - word-spacing: mindestens 0.16-fach der Schriftgröße
        */
        style.textContent = `
          body.${TEST_CLASS},
          body.${TEST_CLASS} *:not(script):not(style):not(noscript):not(svg):not(svg *) {
            line-height: 1.5 !important;
            letter-spacing: 0.12em !important;
            word-spacing: 0.16em !important;
          }

          body.${TEST_CLASS} p,
          body.${TEST_CLASS} li,
          body.${TEST_CLASS} blockquote,
          body.${TEST_CLASS} figcaption,
          body.${TEST_CLASS} dd,
          body.${TEST_CLASS} dt {
            margin-bottom: 2em !important;
          }
        `;

        document.head.appendChild(style);
        document.body.classList.add(TEST_CLASS);
      }

      function removeTextSpacingStyles() {
        document.body.classList.remove(TEST_CLASS);
        const style = document.getElementById(STYLE_ID);
        if (style) style.remove();
      }

      function detectClipping(elements) {
        const clipped = [];

        elements.forEach(el => {
          if (!isVisible(el)) return;

          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();

          const clipsX =
            ["hidden", "clip"].includes(style.overflowX) &&
            el.scrollWidth > el.clientWidth + 2;

          const clipsY =
            ["hidden", "clip"].includes(style.overflowY) &&
            el.scrollHeight > el.clientHeight + 2;

          const fixedHeightWithOverflow =
            rect.height > 0 &&
            el.scrollHeight > el.clientHeight + 2 &&
            ["hidden", "clip"].includes(style.overflowY);

          if (clipsX || clipsY || fixedHeightWithOverflow) {
            clipped.push(el);
          }
        });

        return clipped;
      }

      function detectHorizontalPageScroll() {
        return document.documentElement.scrollWidth > window.innerWidth + 5;
      }

      function detectSuspiciousFixedSizes(elements) {
        const suspicious = [];

        elements.forEach(el => {
          const style = window.getComputedStyle(el);

          const hasFixedHeight =
            style.height &&
            style.height !== "auto" &&
            style.height !== "0px";

          const hasMaxHeight =
            style.maxHeight &&
            style.maxHeight !== "none" &&
            style.maxHeight !== "0px";

          const hasHiddenOverflow =
            ["hidden", "clip"].includes(style.overflow) ||
            ["hidden", "clip"].includes(style.overflowY) ||
            ["hidden", "clip"].includes(style.overflowX);

          if ((hasFixedHeight || hasMaxHeight) && hasHiddenOverflow) {
            suspicious.push(el);
          }
        });

        return suspicious;
      }

      function detectOverlaps(elements) {
        const overlaps = [];

        const candidates = elements
          .filter(isVisible)
          .map(el => ({
            el,
            rect: el.getBoundingClientRect()
          }))
          .filter(item => item.rect.width > 0 && item.rect.height > 0);

        for (let i = 0; i < candidates.length; i++) {
          for (let j = i + 1; j < candidates.length; j++) {
            const a = candidates[i];
            const b = candidates[j];

            // Parent/Child-Überschneidungen sind normal und sollen ignoriert werden.
            if (a.el.contains(b.el) || b.el.contains(a.el)) continue;

            if (!rectsOverlap(a.rect, b.rect)) continue;

            const overlapWidth =
              Math.min(a.rect.right, b.rect.right) -
              Math.max(a.rect.left, b.rect.left);

            const overlapHeight =
              Math.min(a.rect.bottom, b.rect.bottom) -
              Math.max(a.rect.top, b.rect.top);

            if (overlapWidth > 4 && overlapHeight > 4) {
              overlaps.push([a.el, b.el]);
            }

            if (overlaps.length >= maxReportedItems) return overlaps;
          }
        }

        return overlaps;
      }

      function formatElementList(title, elements) {
        if (!elements.length) return "";

        return `
          <h3>${__bar_escapeHtml(title)}</h3>
          <ul>
            ${elements.slice(0, maxReportedItems).map(getProblemSnippet).join("")}
          </ul>
          ${
            elements.length > maxReportedItems
              ? `<p>Weitere ${elements.length - maxReportedItems} Elemente wurden nicht angezeigt.</p>`
              : ""
          }
        `;
      }

      function formatOverlapList(overlaps) {
        if (!overlaps.length) return "";

        return `
          <h3>Mögliche Überlappungen nach Textabstands-Anpassung</h3>
          <ul>
            ${overlaps.slice(0, maxReportedItems).map(pair => {
              const a = pair[0];
              const b = pair[1];

              return `
                <li>
                  <strong>${__bar_escapeHtml(getDomPath(a))}</strong><br>
                  überlappt möglicherweise mit<br>
                  <strong>${__bar_escapeHtml(getDomPath(b))}</strong>
                </li>
              `;
            }).join("")}
          </ul>
          ${
            overlaps.length > maxReportedItems
              ? `<p>Weitere ${overlaps.length - maxReportedItems} Überlappungen wurden nicht angezeigt.</p>`
              : ""
          }
        `;
      }

      try {
        if (!document.body) {
          return {
            id: 'R2148',
            reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-5-eingabefelder-zu-nutzerdaten-vermitteln-den-zweck', 'Prüfschritt aufrufen'],
            reqInfo: ['Prüfschritt 9.1.4.12', 'Textabstände anpassbar'],
            title: "Textabstände anpassbar",
            status: "check",
            content: "Die Prüfung konnte nicht ausgeführt werden, da kein <code>body</code>-Element gefunden wurde."
          };
        }

        const textElementsBefore = getTextElements();

        if (!textElementsBefore.length) {
          return {
            id: 'R2148',
            reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-5-eingabefelder-zu-nutzerdaten-vermitteln-den-zweck', 'Prüfschritt aufrufen'],
            reqInfo: ['Prüfschritt 9.1.4.12', 'Textabstände anpassbar'],
            title: "Textabstände anpassbar",
            status: "check",
            content: "Es wurden keine sichtbaren Textelemente gefunden. Bitte manuell prüfen."
          };
        }

        const originalState = getOriginalState(textElementsBefore);
        const suspiciousFixedSizesBefore = detectSuspiciousFixedSizes(textElementsBefore);

        injectTextSpacingStyles();

        // Layout neu berechnen lassen
        document.body.offsetHeight;

        const textElementsAfter = getTextElements();

        const clippedAfter = detectClipping(textElementsAfter);
        const overlapsAfter = detectOverlaps(textElementsAfter);
        const hasHorizontalScrollAfter = detectHorizontalPageScroll();

        removeTextSpacingStyles();

        const problemCount =
          clippedAfter.length +
          overlapsAfter.length +
          suspiciousFixedSizesBefore.length +
          (hasHorizontalScrollAfter ? 1 : 0);

        if (suspiciousFixedSizesBefore.length) {
          warnings.push(`
            <p>
              Es wurden Elemente mit fester Höhe oder maximaler Höhe und verstecktem Overflow gefunden.
              Solche Container sind häufig problematisch, wenn Textabstände durch Nutzer:innen erhöht werden.
            </p>
          `);
        }

        if (hasHorizontalScrollAfter) {
          warnings.push(`
            <p>
              Nach Anwendung der WCAG-Textabstände entsteht horizontales Scrollen auf Seitenebene.
              Das kann auf abgeschnittene oder nicht umbrechende Inhalte hinweisen.
            </p>
          `);
        }

        let status = "pass";

        if (problemCount > 0) {
          status = "check";
        }

        let content = `
          <p>
            Die Seite wurde mit folgenden Textabständen und Einstellungen geprüft:<br>
            <code>line-height: 1.5</code>, <code>letter-spacing: 0.12em</code>, <code>word-spacing: 0.16em</code>, <code>margin-bottom: 2em</code>
          </p>
          <p>
            Geprüfte sichtbare Textelemente: <strong>${textElementsBefore.length}</strong>
          </p>
        `;

        if (status === "pass") {
          content += `
            <p>
              Es wurden keine offensichtlichen Probleme durch angepasste Textabstände erkannt.
              Eine manuelle Sichtprüfung ist dennoch empfohlen, da Überlappungen und abgeschnittene Inhalte nicht immer zuverlässig automatisiert erkannt werden können.
            </p>
          `;
        } else {
          content += `
            <p>
              Es wurden mögliche Probleme gefunden. Bitte die folgenden Stellen manuell prüfen.
              Nicht jede Auffälligkeit ist automatisch ein WCAG-Verstoß.
            </p>
          `;

          content += warnings.join("");

          content += formatElementList(
            "Möglicherweise abgeschnittener Text nach Textabstands-Anpassung",
            clippedAfter
          );

          content += formatElementList(
            "Elemente mit fester Höhe / verstecktem Overflow",
            suspiciousFixedSizesBefore
          );

          content += formatOverlapList(overlapsAfter);
        }

        return {
          id: 'R2148',
          reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-5-eingabefelder-zu-nutzerdaten-vermitteln-den-zweck', 'Prüfschritt aufrufen'],
          reqInfo: ['Prüfschritt 9.1.4.12', 'Textabstände anpassbar'],
          title: "Textabstände anpassbar",
          status: status,
          content: content
        };

      } catch (error) {
        removeTextSpacingStyles();

        return {
          id: 'R2148',
          reqLink: ['https://bitvtest.de/pruefschritt/bitv-20-web/bitv-20-web-9-1-3-5-eingabefelder-zu-nutzerdaten-vermitteln-den-zweck', 'Prüfschritt aufrufen'],
          reqInfo: ['Prüfschritt 9.1.4.12', 'Textabstände anpassbar'],
          title: "Textabstände anpassbar",
          status: "check",
          content: `
            <p>Die Prüfung konnte nicht vollständig ausgeführt werden.</p>
            <p><strong>Fehler:</strong> ${__bar_escapeHtml(error.message || String(error))}</p>
          `
        };
      }
    }

  };

  const __bar_g = elId => document.getElementById(elId);
  const __bar_all = cssSel => document.querySelectorAll(cssSel);

  function cloneEl(el, container = null) {
    /*return el.parentElement.outerHTML;*/
    el.classList.add("highlight-temp");
    let parent = el.parentElement;
    if (container) parent = container;
    const html = parent.outerHTML;
    el.classList.remove("highlight-temp");
    /*return html;*/
    const iframe = document.createElement("iframe");
    iframe.srcdoc = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            * {
              font-family: Arial, sans-serif;
            }

            body {
              margin: 16px;
            }

            .highlight-temp {
                border: 3px solid #ff00c8 !important;
                outline-offset: 3px !important;
                box-shadow: 0 0 10px #ff00c877;
                border-radius: 4px;
            }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `;

    return iframe.outerHTML;
  }

  function getSelector(el) {
    if (!el) return "(node)";
    let s = (el.tagName || "").toLowerCase();

    if (el.classList && el.classList.length) {
      s += "." + Array.from(el.classList).slice(0, 6).join(".");
    }

    if (el.id) {
      s += "#" + el.id;
    }

    return (s || "(node)");
  }

  function getElTag(el) {
    const openingTag = el.cloneNode(false).outerHTML;
    return openingTag.slice(0, openingTag.indexOf('</'));
  }

  function getDomPath(el, container = null) {
    const parts = [];
    let current = el;
    let depth = 0;


    while (current && current.nodeType === 1 && depth < 6) {
      let part = current.tagName.toLowerCase();

      if (current.id) {
        part += `#${current.id}`;
        parts.unshift(part);
        break;
      }

      if (current.classList && current.classList.length) {
        part += "." + [...current.classList].slice(0, 3).join(".");
      }

      let parent = current.parentElement;
      if (container) parent = container;

      if (parent) {
        const sameTagSiblings = [...parent.children].filter(
          sibling => sibling.tagName === current.tagName
        );

        if (sameTagSiblings.length > 1) {
          part += `:nth-of-type(${sameTagSiblings.indexOf(current) + 1})`;
        }
      }

      parts.unshift(part);
      current = parent;
      depth++;
    }

    return parts.join(" > ");
  }

  function normalizeStatus(status) {
    return ["pass", "check", "fail"].includes(status) ? status : "check";
  }

  async function runTests(testNames) {
    const results = [];

    for (const name of testNames) {
      const fn = tests[name];

      if (typeof fn !== "function") {
        results.push({
          id: `Error`,
          reqLink: ['#', 'Error'],
          reqInfo: [`Test ${name} nicht gefunden`, `Betroffen: ${name}`],
          title: `Unbekannter Test: ${name}`,
          status: "crash",
          content: "This test name is configured but has no matching implementation."
        });
        continue;
      }

      try {
        const result = await fn();

        results.push({
          id: result?.id || name,
          reqLink: result?.reqLink || ['https://bitvtest.de/pruefverfahren/bitv-20-web', 'Weitere Prüfschritte anzeigen'],
          reqInfo: result?.reqInfo || ['', ''],
          title: result?.title || name,
          status: normalizeStatus(result?.status),
          content: result?.content || ""
        });
      } catch (err) {
        results.push({
          id: `Error`,  
          reqLink: ['', 'Error'],
          reqInfo: [`${err.name} im Test`, `${name}: <code>${err.name || 'Unbekannter Fehler'}</code>`],
          title: `${err.name} in test: ${name}`,
          status: "crash",
          content: `<pre>${__bar_escapeHtml(err.toString() || String(err))}</pre><pre>${__bar_escapeHtml(err.stack || err)}</pre>`
        });
      }
    }

    return results;
  }

  function getSummary(results) {
    return results.reduce(
      (acc, result) => {
        acc[result.status] = (acc[result.status] || 0) + 1;
        return acc;
      },
      { pass: 0, check: 0, fail: 0, crash: 0 }
    );
  }

  function getBadgeLabel(status) {
    if (status === "pass") return "BESTANDEN";
    if (status === "check") return "PRÜFEN";
    if (status === "fail") return "PROBLEM";
    if (status === "crash") return "ERROR";
    return "CHECK";
  }

  function openReport(results) {
    const summary = getSummary(results);

    const reportWindow = window.open("", "_blank");
    if (!reportWindow) {
      alert("Popup wurde blockiert. Bitte erlaube Popups auf dieser Seite, um die Prüfung durchzuführen.");
      return;
    }

    const ratingTotal = (summary.fail + summary.pass);
    const totalRating = summary.pass / ratingTotal;
    let ratingColor = 'pass';
    if (totalRating <= 0.7) ratingColor = 'check';
    if (totalRating <= 0.4) ratingColor = 'fail';
    const ratingOutput = (totalRating*100).toFixed(0);

    const html = `
      <!doctype html>
      <html lang="de">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="robots" content="noindex, nofollow">
        <title>Barrierefreiheit Analyse Report</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css">
        <base href="${window.location.origin}">
        <style>
          :root {
              --gray-0: #fff;
              --gray-50: #eeeeef;
              --gray-100: #dfe1e2;
              --gray-200: #caced2;
              --gray-300: #b1b9c2;
              --gray-400: #919eae;
              --gray-500: #718199;
              --gray-600: #5e6b81;
              --gray-700: #4f5768;
              --gray-800: #3e434d;
              --gray-900: #2d2f35;
              --gray-950: #1d1e21;
              --gray-970: #141416;
              --gray-990: #0f0f10;
              --gray-999: #000;

              --info-50: #ebf1f2;
              --info-100: #d6e9eb;
              --info-200: #b5e1e8;
              --info-300: #87dbeb;
              --info-400: #4ad4f5;
              --info-500: #0bc6ff;
              --info-600: #06a1da;
              --info-700: #1079a6;
              --info-800: #165575;
              --info-900: #17374a;
              --info-950: #12212b;
              --info-970: #0f161b;
              --info-990: #0d1012;

              --pass-50: #fbfcfb;
              --pass-100: #f2f6f1;
              --pass-200: #e0eee0;
              --pass-300: #c4e6c4;
              --pass-400: #99de9b;
              --pass-500: #69d670;
              --pass-600: #48c955;
              --pass-700: #3ca74b;
              --pass-800: #367a41;
              --pass-900: #2c5134;
              --pass-950: #1e3122;
              --pass-970: #172019;
              --pass-990: #121613;

              --check-50: #fcfcfa;
              --check-100: #f8f6f0;
              --check-200: #f3edda;
              --check-300: #f3e2b7;
              --check-400: #f8d27f;
              --check-500: #ffbc40;
              --check-600: #f9a218;
              --check-700: #cf8014;
              --check-800: #945d1c;
              --check-900: #5f3f1e;
              --check-950: #382717;
              --check-970: #231b13;
              --check-990: #181410;

              --fail-50: #fcfbfb;
              --fail-100: #f6f1f1;
              --fail-200: #f0dfde;
              --fail-300: #eac2c0;
              --fail-400: #e69191;
              --fail-500: #e25d61;
              --fail-600: #d73a44;
              --fail-700: #b2313e;
              --fail-800: #822e3a;
              --fail-900: #552830;
              --fail-950: #331c20;
              --fail-970: #211618;
              --fail-990: #171113;

              --crash-50: #f0edf0;
              --crash-100: #e4dce6;
              --crash-200: #d6c3da;
              --crash-300: #c6a2d0;
              --crash-400: #b378c7;
              --crash-500: #9d4dbd;
              --crash-600: #813fa0;
              --crash-700: #65397e;
              --crash-800: #4a305b;
              --crash-900: #32253c;
              --crash-950: #1f1924;
              --crash-970: #151218;
              --crash-990: #100e11;
          }

          * {
              padding: 0;
              margin: 0;
          }

          body {
              font-family: Arial, sans-serif;
              line-height: 1.5;
              margin: 0;
              padding: 40px 20px;
              background: var(--gray-200);
              color: var(--gray-970);

              margin: 0;
              font-family: "Segoe UI", "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
              background: var(--gray-50);
              color: var(--gray-990);
              line-height: 1.55;

              background-size: 40px 40px;
              background-image: radial-gradient(circle, var(--gray-300) 1px, var(--gray-100) 1px);
          }

          h1 {
              margin-top: 0;
              margin-bottom: 8px;
              font-size: 1.5rem;
              font-weight: 700;
              background: var(--gray-50);
              padding: 5px 15px;
              border-radius: 6px;
              border: 1px solid var(--gray-300);
          }

          h2 {
              font-size: 1.25rem;
              font-weight: 600;
          }

          h2,
          h3,
          h4,
          h5,
          h6 {
            margin-top: 10px;
          }

          strong {
              font-weight: 600;
          }

          a {
              color: var(--info-700);
          }

          ol,
          ul {
              padding-left: 30px;
          }

          li {
              padding: 4px 10px;
              border: 1px solid var(--gray-400);
              border-bottom-width: 3px;
              margin-top: 10px;
              border-radius: 4px;
              box-shadow: 0 0 8px var(--gray-200);
              overflow-wrap: break-word;
          }

          img {
              border-radius: 4px;
              border: 1px solid var(--gray-300);
              margin: 5px 5px 5px 0;
          }

          button,
          input {
              font-family: "Segoe UI", "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
          }

          button {
              background: var(--gray-800);
              color: var(--gray-50);
              padding: 5px 12px;
              border-radius: 6px;
              border: 1px solid var(--gray-900);
              font-weight: 500;
              margin: 2px 0;
          }

          button:hover {
              background: var(--gray-50);
              color: var(--gray-950);
          }

          code {
              background: var(--gray-50);
              padding: 1px 3px;
              border-radius: 3px;
          }

          iframe {
            border: none;
            width: 100%;
            height: 400px;
          }

          .content {
              max-width: 1300px;
              margin: 0 auto;
          }

          .headFlex {
            display: flex;
            justify-content: space-between;
            margin: 40px 0;
            flex-wrap: wrap;
          }

          .meta {
              margin-bottom: 24px;
              color: var(--gray-900);
          }

          .score-box h2 {
            margin: 0 0 10px
          }

          .score-box {
            padding: 15px 15px;
            margin-bottom: 24px;
            background: var(--gray-50);
            border-radius: 0 0 6px 6px;
            border: 1px solid var(--gray-200)
          }

          .summary {
              display: flex;
              gap: 10px;
              flex-wrap: wrap;
          }

          .summary-box {
              background: var(--gray-50);
              border: 1px solid var(--gray-300);
              border-radius: 8px;
              padding: 12px 16px;
              min-width: 120px;
              font-size: 1.25rem;
              text-align: center;
          }

          .summary-pass {
              background: var(--pass-100);
              color: var(--pass-970);
              border: 3px solid var(--pass-600);
          }

          .summary-check {
              background: var(--check-100);
              color: var(--check-970);
              border: 3px solid var(--check-600);
          }

          .summary-fail {
              background: var(--fail-100);
              color: var(--fail-970);
              border: 3px solid var(--fail-600);
          }

          .summary-crash {
              background: var(--crash-100);
              color: var(--crash-970);
              border: 3px solid var(--crash-600);
          }

          .box {
              background: var(--gray-0);
              border: 2px solid var(--gray-400);
              margin-bottom: 10px;
              box-shadow: 0 0 5px #0001;
              transition: all 0.2s;
          }

          details[open].box {
              margin-bottom: 30px;
              box-shadow: 0 0 5px #0003;
              transition: all 0.2s;
          }

          .box summary,
          .box-content {
              padding: 10px 10px 10px 16px;
          }

          .box-content summary {
              color: var(--info-700);
          }

          details {
              border: 1px solid var(--gray-400);
              border-radius: 6px;
              margin-top: 5px;
          }

          summary {
              border-radius: 3px;
          }

          details[open]>summary {
              border-bottom: 1px solid var(--gray-400);
              border-radius: 3px 3px 0 0;
          }

          .reqHr {
              border: none;
              border-top: 2px dashed var(--gray-500);
              margin: 10px 0;
          }

          summary:hover {
              background: #0001;
          }

          .box-header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
          }

          .box h2 {
              margin: 0;
              font-size: 18px;
          }

          .badge {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 6px;
              font-size: 12px;
              font-weight: bold;
              letter-spacing: 0.03em;
          }

          .badge-pass {
              background: var(--pass-200);
              color: var(--pass-700);
          }

          .badge-check {
              background: var(--check-200);
              color: var(--check-700);
          }

          .badge-fail {
              background: var(--fail-200);
              color: var(--fail-700);
          }

          .badge-crash {
              background: var(--crash-200);
              color: var(--crash-700);
          }

          .box-pass {
              border-left: 15px solid var(--pass-600);
          }

          .box-check {
              border-left: 15px solid var(--check-600);
          }

          .box-fail {
              border-left: 15px solid var(--fail-600);
          }

          .box-crash {
              border-left: 15px solid var(--crash-600);
          }

          .box-pass .box-header {
              background: var(--pass-50);
              color: var(--pass-970);
          }

          .box-check .box-header {
              background: var(--check-50);
              color: var(--check-970);
          }

          .box-fail .box-header {
              background: var(--fail-50);
              color: var(--fail-970);
          }

          .box-crash .box-header {
              background: var(--crash-50);
              color: var(--crash-970);
          }

          .box-pass .box-header:hover {
              background: var(--pass-200);
          }

          .box-check .box-header:hover {
              background: var(--check-200);
          }

          .box-fail .box-header:hover {
              background: var(--fail-200);
          }

          .box-crash .box-header:hover {
              background: var(--crash-200);
          }

          code,
          pre {
              background: var(--gray-50);
              border: 1px solid var(--gray-200);
              border-radius: 4px;
              padding: 2px 4px;
          }

          pre {
              padding: 12px;
              overflow: auto;
          }

          ul {
              padding-left: 20px;
          }

          td {
              padding: 10px;
          }

          .clonedElement {
              background: var(--gray-50);
              border-radius: 6px;
              border: 3px solid var(--gray-200);
              padding: 5px 10px;
              box-shadow: 5px 5px 15px var(--gray-200);
              margin: 0 10px 10px 0;
          }

          summary::marker,
          summary::-webkit-details-marker {
              list-style: none;
              display: none;
          }

          summary {
              list-style: none;
          }

          details>summary .toggleText {
              margin: 0;
              padding-left: 20px;
              position: relative;
          }

          /*https://symbolonly.com/arrow-symbols.html*/
          details>summary .toggleText::before {
              content: '⮞ ';
              position: absolute;
              font-weight: 900;
              left: 0;
              top: 0;
              color: var(--gray-600);
              transition: all 0.2s;
          }

          details[open]>summary .toggleText::before {
              top: 0.05rem;
              transform: rotate(90deg);
              transition: all 0.2s;
          }

          .toggleText i,
          .toggleText svg {
            color: var(--gray-900);
            background: var(--gray-100);
            padding: 5px;
            border-radius: 8px;
          }

          .inline-content {
              padding:10px;
          }

          .popupButton {
            margin-top: 5px;
          }

          details.reqirementDetails {
            border: 1px solid var(--gray-200);
          }

          .reqirementDetails summary {
            padding: 2px 8px;
            color: var(--gray-800);
          }

          summary,
          button {
            cursor: pointer;
          }

          button:focus-visible,
          a:focus-visible,
          summary:focus-visible {
            outline: 3px solid var(--info-700);
            outline-offset: 3px;
            border-radius: 4px;
          }

          .box-content {
            padding: 20px;
          }

          @media (max-width: 700px) {
            body {
              padding: 20px 12px;
            }

            .headFlex {
              flex-direction: column;
              gap: 20px;
              margin: 20px 0;
            }

            .box-header {
              align-items: flex-start;
            }

            .box-header h2 {
              font-size: 1rem;
            }

            .box-pass,
            .box-check,
            .box-fail,
            .box-crash {
              border-left-width: 10px;
            }
          }

          .headFlex > * {
            width: calc(50% - 10px);
            min-width: 500px;
          }

          .meta {
            word-break: break-all;
          }

          .chart {
            display: flex;
            width: 100%;
            height: 20px;
            border-radius: 6px 6px 0 0;
            overflow: hidden;
            background: #ccc;
          }

          .segment {
            height: 100%;
          }

          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              transition-duration: 0.01ms !important;
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              scroll-behavior: auto !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="content">
          <small>Dies ist ein Hilfwerkzeug, garantiert keine Korrektheit der Ergebnisse und ersetzt keine vollständige Prüfung auf Barrierefreiheit.</small>
          <h1><i class="ti ti-accessible"></i> Barrierefreiheit Analyse Report</h1>

          <div class="headFlex">
            <div>
              <div class="meta">
                <div class="metaUrl"><strong>Seite/URL:</strong> <a href="${__bar_escapeHtml(location.href)}" target="_blank">${__bar_escapeHtml(location.href)} <i class="ti ti-arrow-up-right"></i></a></div>
                <div class="metaDate"><strong>Erstellt:</strong> ${__bar_escapeHtml(new Date().toLocaleString())}</div>
                <div class="metaCount"><strong>Geprüfte Tests:</strong> ${results.length}</div>
              </div>
              
              <div id="chart" class="chart"></div>
              <div class="score-box">
                <h2>Gesamtwertung: <span style="color:var(--${ratingColor}-950); background:var(--${ratingColor}-300); padding: 0 4px; border-radius: 6px">${ratingOutput}%</span></h2>
                <div class="summary">
                  ${summary.crash > 0 ? `
                  <div class="summary-box summary-crash">
                    Error
                    <strong>${summary.crash}</strong>
                  </div>` : ''}
                  <div class="summary-box summary-fail">
                    Problem
                    <strong>${summary.fail}</strong>
                  </div>
                  <div class="summary-box summary-check">
                    Prüfen
                    <strong>${summary.check}</strong>
                  </div>
                  <div class="summary-box summary-pass">
                    Bestanden
                    <strong>${summary.pass}</strong>
                  </div>
                </div>
              </div>

              <button onclick="openBoxes()">⮟ Alle ausklappen</button>
              <button onclick="closeBoxes()">⮞ Alle zuklappen</button>
            </div>
            <div>
              <canvas id="summary-chart" width="500" height="300" style="max-width: 100%;"></canvas>
            </div>
          </div>

          ${results.map(r => `<details class="box box-${r.status}" id="${r.uuid}" ${STATUS_IS_OPENED[r.status] ? 'open' : ''}>
            <summary class="box-header">
              <h2 class="toggleText">${r.title}</h2>
              <span class="badge badge-${r.status}">${getBadgeLabel(r.status)}</span>
            </summary>
            <div class="box-content details-content">
              <div class="resultContent">
                ${r.content}
              </div>
              <hr class="reqHr">
              <details class="reqirementDetails">
                <summary>
                  <p class="toggleText">Weitere Infos zur Anforderung</p>
                </summary>
                <div class="inline-content details-content">
                  <div class="reqInfo">
                    <p><strong><i class="ti ti-accessible"></i> ${__bar_escapeHtml(r.reqInfo[0])}</strong><br>
                      ${__bar_escapeHtml(r.reqInfo[1])}<br>
                      <a class="reqLink" href="${__bar_escapeHtml(r.reqLink[0])}" target="_blank">${__bar_escapeHtml(r.reqLink[1])}</a><br>
                      <span class="reqId">Projektinterne ID: ${__bar_escapeHtml(r.id)}</span>
                    </p>
                    <button class="popupButton removeInPopup" onclick="openPopup(this, '${__bar_escapeHtml(r.title)}')">Ergebnisse in Popup öffnen</button>
                  </div>
                </div>
              </details>
            </div>
          </details>
        `).join("")}
        </div>

        <script>
          const TEST_CLASS = "wcag-text-spacing-test";
          const STYLE_ID = "wcag-text-spacing-test-style";
          document.body.style.fontSize = 'unset'; //2144
          document.body.classList.remove(TEST_CLASS); //2148
          const style2148 = document.getElementById(STYLE_ID); //2148
          if (style2148) style2148.remove(); //2148

          function cssVar(s) {
              return getComputedStyle(document.documentElement).getPropertyValue(s);
          }

          function openPopup(button, docTitle) {
            const details = button.closest('details.box');
            const clone = details.cloneNode(true);
            clone.querySelectorAll('.removeInPopup').forEach(el => el.remove()); /*remove cloned popup button*/
            clone.setAttribute("open", "true");

            let styles = "";
            document.querySelectorAll("style").forEach(styleTag => {
              styles += styleTag.outerHTML;
            });

            const popup = window.open("", "_blank", "width=700,height=400");
            popup.document.write(\`
              <html>
                <head>
                  <title>\$\{docTitle\} – Popup</title>
                  \$\{styles\}
                </head>
                <body>
                  \$\{clone.outerHTML\}
                </body>
              </html>
            \`);

            popup.document.close();
          }
        </script>

        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <script>
          function openBoxes(scope = '') {
            document.querySelectorAll('details.box' + scope).forEach(el => el.setAttribute('open', ''));
          }
          
          function closeBoxes(scope = '') {
            document.querySelectorAll('details.box' + scope).forEach(el => el.removeAttribute('open'));
          }

          const ctx = document.getElementById('summary-chart').getContext('2d');
          const data = {
            labels: [${summary.crash > 0 ? `'Error',` : ''} 'Problem', 'Prüfen', 'Bestanden'],
            datasets: [{
              label: 'Testfälle',
              data: [${summary.crash > 0 ? `${summary.crash},` : ''} ${summary.fail}, ${summary.check}, ${summary.pass}],
              backgroundColor: [
                ${summary.crash > 0 ? `cssVar('--crash-600'),` : ''}
                cssVar('--fail-600'), // fail
                cssVar('--check-600'), // check
                cssVar('--pass-600') // pass
              ],
              borderColor: [
                ${summary.crash > 0 ? `'#ffffff00',` : ''}
                '#ffffff00',
                '#ffffff00',
                '#ffffff00',
              ],
              borderWidth: 2
            }]
          };

          const config = {
            type: 'doughnut',
            data: data,
            options: {
              responsive: false,
              plugins: {
                legend: {
                  position: 'right',
                },
                tooltip: {
                  enabled: true
                }
              }
            }
          };

          new Chart(ctx, config);
        </script>
        <script>
          const barData = data.datasets[0].data.map((value, i) => ({
            value,
            color: data.datasets[0].backgroundColor[i]
          }));

          function renderChart(element, barData) {
            const total = barData.reduce((sum, item) => sum + item.value, 0);

            element.replaceChildren();

            barData.forEach(item => {
              const segment = document.createElement("div");
              segment.className = "segment";
              segment.style.width = \`\${(item.value / total) * 100}%\`;
              segment.style.backgroundColor = item.color;
              element.appendChild(segment);
            });
          }

          renderChart(document.getElementById("chart"), barData);
        </script>
      </body>
      </html>
    `;
    reportWindow.document.open();
    reportWindow.document.write(html);
    reportWindow.document.close();
  }

  function __bar_escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  /*function getRootVar(cssVar) {
    return window.getComputedStyle(document.body).getPropertyValue(cssVar);
  }*/

  async function __bar_init() {
    try {
      const results = await runTests(selectedTests);
      if (RESULTS_SORT_FAILtoPASS) {
        results.sort((a, b) => {
          const order = { crash: 0, fail: 1, check: 2, pass: 3 };
          return order[a.status] - order[b.status];
        });
      }
      results.forEach(obj => obj.uuid = crypto.randomUUID());
      openReport(results);
    } catch (err) {
      console.error("Page analyzer failed:", err);
      alert("Page analyzer failed: " + (err.message || String(err)));
    }
    document.querySelectorAll('[data-scope="__bar318a5bb8aaf3e"]').forEach((el)=>{el.remove()}); //snipe remove prior execution files
  }

  __bar_init();
})();