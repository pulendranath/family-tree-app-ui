import React, { useEffect, useState, useRef } from 'react';
import Header from '../components/Header';
import Tree from 'react-d3-tree';
import './FamilyTreeComponent.css';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import translations from '../utils/translations.json';
import { Canvg } from 'canvg';

const FamilyTreeComponent = ({ data }) => {
  const treeContainer = useRef(null);
  const [treeData, setTreeData] = useState(null);
  const [translate, setTranslate] = useState({ x: 0, y: 120 });
  const [language, setLanguage] = useState('en');
  const [zoom, setZoom] = useState(0.8);
  const [rootId, setRootId] = useState(null);
  const [highlightUserId, setHighlightUserId] = useState(null);
  const navigate = useNavigate();

  const nameMap = translations || {};

  /* ---------------- Build tree ---------------- */
  const buildTree = (dataInput, rootIdArg = null) => {
    if (!Array.isArray(dataInput)) return null;
    const used = new Set();
    const idMap = Object.fromEntries(dataInput.map((p) => [p.id, p]));
    const parentMap = {};
    for (const person of dataInput) {
      if (!parentMap[person.parentId]) parentMap[person.parentId] = [];
      parentMap[person.parentId].push(person);
    }

    const buildIndividualNode = (person, level) => {
      const fullName = `${person.firstName || ''} ${person.lastName || ''}`.trim();
      const translatedName =
        nameMap?.[fullName]?.[language] || fullName || person.name || `#${person.id}`;

      return {
        name: translatedName.slice(0, 2), // initials
        attributes: {
          fullName: translatedName,
          imageUrl: person.imageUrl || '',
          isHighlightUser: person.id === highlightUserId,
          originalId: person.id,
        },
        id: person.id,
        level,
        visible: false,
        children: [],
      };
    };

    const buildNode = (person, level = 0) => {
      if (!person || used.has(person.id)) return null;
      used.add(person.id);

      const spouse = person.spouseId && idMap[person.spouseId];
      const isSpouseProcessed = spouse && used.has(spouse.id);

      if (spouse && !isSpouseProcessed) {
        used.add(spouse.id);
        const node = {
          name: '❤️',
          _type: 'spouse-group',
          level,
          visible: false,
          children: [],
          spouses: [
            { ...buildIndividualNode(person, level), id: person.id },
            { ...buildIndividualNode(spouse, level), id: spouse.id },
          ],
        };

        const children = [...(parentMap[person.id] || []), ...(parentMap[spouse.id] || [])];
        const uniqueChildren = Array.from(new Set(children.map((c) => c.id))).map((id) => idMap[id]);
        for (const child of uniqueChildren) {
          const childNode = buildNode(child, level + 1);
          if (childNode) node.children.push(childNode);
        }
        return node;
      } else {
        const node = buildIndividualNode(person, level);
        const children = parentMap[person.id] || [];
        for (const child of children) {
          const childNode = buildNode(child, level + 1);
          if (childNode) node.children.push(childNode);
        }
        return node;
      }
    };

    const roots = rootIdArg
      ? dataInput.filter((p) => p.id === Number(rootIdArg))
      : dataInput.filter((p) => !p.parentId && (!p.spouseId || !idMap[p.spouseId]?.parentId));

    const tree = roots.map((r) => buildNode(r)).filter(Boolean);
    return tree.length === 1 ? tree[0] : { name: 'Root', visible: false, level: 0, children: tree };
  };

  /* ---------------- Reveal animation ---------------- */
  const revealLevels = (tree, maxLevel) => {
    for (let lvl = 0; lvl <= maxLevel; lvl++) {
      setTimeout(() => {
        setTreeData((prev) => {
          if (!prev) return prev;
          const updated = JSON.parse(JSON.stringify(prev));
          const revealNodes = (node) => {
            if (node.level === lvl) node.visible = true;
            if (node.children) node.children.forEach(revealNodes);
            if (node._type === 'spouse-group' && node.spouses) {
              node.spouses.forEach((s) => {
                if (s.level === lvl) s.visible = true;
              });
            }
          };
          revealNodes(updated);
          return updated;
        });
      }, lvl * 350);
    }
  };

  const getMaxLevel = (node) => {
    if (!node) return 0;
    let max = node.level || 0;
    if (node.children) for (const child of node.children) max = Math.max(max, getMaxLevel(child));
    if (node._type === 'spouse-group' && node.spouses)
      for (const s of node.spouses) max = Math.max(max, s.level || 0);
    return max;
  };

  /* ---------------- Renderers ---------------- */
  const renderCustomNode = ({ nodeDatum }) => {
    if (!nodeDatum.visible) return <g />;
    const isSpouseGroup = nodeDatum._type === 'spouse-group';
    if (isSpouseGroup && nodeDatum.spouses) {
      return (
        <g className="fade-in">
          <text y={-30} textAnchor="middle" className="heart-symbol">
            ❤️
          </text>
          <g transform="translate(-70, 0)">{renderPersonNode(nodeDatum.spouses[0], 'left')}</g>
          <g transform="translate(70, 0)">{renderPersonNode(nodeDatum.spouses[1], 'right')}</g>
        </g>
      );
    }
    return renderPersonNode(nodeDatum, 'center');
  };

  const renderPersonNode = (node, position) => {
    if (!node.visible) return <g />;
    const fullName = node.attributes?.fullName || '';
    const imageUrl = node.attributes?.imageUrl || '';
    const resolvedImageUrl =
      imageUrl && imageUrl.startsWith('/') ? process.env.PUBLIC_URL + imageUrl : imageUrl;
    const initials = node.name || '';
    const nodeId = node.id || node.attributes?.originalId || Math.random().toString(36).slice(2);
    const clipId = `clip-${nodeId}`;
    const nameX = position === 'left' ? -48 : position === 'right' ? 48 : 34;
    const anchor = position === 'left' ? 'end' : 'start';
    const isHighlightUser = !!node.attributes?.isHighlightUser;
    const hasImage = !!imageUrl;

    return (
      <g className={`fade-in ${isHighlightUser ? 'highlight-user' : ''}`} style={{ cursor: 'pointer' }}>
        {/* Highlighted user with three static rings */}
        {hasImage && isHighlightUser ? (
          <>
            <defs>
              <clipPath id={clipId}>
                <circle cx="0" cy="0" r="22" />
              </clipPath>
            </defs>

            {/* outer blue ring (solid, static) */}
            <circle className="outer-ring" cx="0" cy="0" r="34" fill="none" />

            {/* golden ring */}
            <circle className="gold-ring" cx="0" cy="0" r="28" fill="none" />

            {/* avatar image clipped */}
            <image
              href={resolvedImageUrl}
              x="-22"
              y="-22"
              width="44"
              height="44"
              clipPath={`url(#${clipId})`}
              className="avatar-image"
            />

            {/* white stroke around image */}
            <circle className="white-stroke" cx="0" cy="0" r="22" fill="none" />
          </>
        ) : hasImage ? (
          // normal image (no highlight)
          <>
            <defs>
              <clipPath id={clipId}>
                <circle cx="0" cy="0" r="22" />
              </clipPath>
            </defs>

            <image
              href={resolvedImageUrl}
              x="-22"
              y="-22"
              width="44"
              height="44"
              clipPath={`url(#${clipId})`}
              className="avatar-image"
            />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#333" strokeWidth="1.5" />
          </>
        ) : (
          // initials fallback
          <>
            <circle r={22} className="avatar-circle" />
            <text textAnchor="middle" y="6" className="avatar-text">
              {initials}
            </text>
          </>
        )}

        <title>{isHighlightUser ? '👈 You are here' : 'Click to expand'}</title>

        {/* name */}
        <text x={nameX} y={6} className="full-name" textAnchor={anchor} fontSize={12}>
          {fullName}
        </text>

        {/* arrow pointing to highlighted user */}
        {isHighlightUser && (
          <g className="highlight-arrow-group" transform="translate(0,-48)">
            {/* small pointer triangle */}
            <polygon points="-10,-6 10,-6 0,8" className="highlight-arrow" />
            {/* label text above arrow */}
            <text x="0" y="-10" textAnchor="normal" className="highlight-label">
              You are here
            </text>
          </g>
        )}
      </g>
    );
  };

  /* ---------------- Export helpers ---------------- */
  const exportSvgToCanvas = async () => {
    const svg = treeContainer.current?.querySelector('svg');
    if (!svg) return null;

    const clone = svg.cloneNode(true);
    let bbox;
    try {
      bbox = svg.getBBox();
    } catch {
      bbox = { x: 0, y: 0, width: svg.clientWidth, height: svg.clientHeight };
    }
    const width = bbox.width || svg.clientWidth || 1000;
    const height = bbox.height || svg.clientHeight || 1000;
    const scale = 3;

    const whiteBackground = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    whiteBackground.setAttribute('x', bbox.x || 0);
    whiteBackground.setAttribute('y', bbox.y || 0);
    whiteBackground.setAttribute('width', width);
    whiteBackground.setAttribute('height', height);
    whiteBackground.setAttribute('fill', '#ffffff');
    clone.insertBefore(whiteBackground, clone.firstChild);

    clone.querySelectorAll('path').forEach((path) => {
      const className = path.getAttribute('class') || '';
      const isSpouse = className.includes('link-spouse');
      const isChild = className.includes('link-child');
      path.setAttribute('stroke', isSpouse ? '#e91e63' : isChild ? '#2196f3' : '#000');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('fill', 'none');
    });

    clone.querySelectorAll('text').forEach((text) => {
      text.setAttribute('fill', 'black');
      text.setAttribute('font-family', 'Arial, sans-serif');
    });

    clone.setAttribute('width', width);
    clone.setAttribute('height', height);
    clone.setAttribute('viewBox', `${bbox.x || 0} ${bbox.y || 0} ${width} ${height}`);

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const v = await Canvg.from(ctx, svgString, { scale });
    await v.render();

    return { canvas, width: canvas.width, height: canvas.height };
  };

  const exportToPDF = async () => {
    const result = await exportSvgToCanvas();
    if (!result) return;
    const { canvas, width, height } = result;
    const orientation = width > height ? 'l' : 'p';
    const pdf = new jsPDF(orientation, 'pt', [width, height]);
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, width, height);
    pdf.save('family-tree.pdf');
  };

  const exportToPNG = async () => {
    const result = await exportSvgToCanvas();
    if (!result) return;
    const { canvas } = result;
    const link = document.createElement('a');
    link.download = 'family-tree.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  /* ---------------- Controls ---------------- */
  const handleZoom = (amount) => {
    setZoom((prev) => Math.min(3, Math.max(0.2, prev + amount)));
  };

  const handleExportSubtree = (id) => {
    setRootId(id || null);
    const built = buildTree(data, id || null);
    const maxLevel = getMaxLevel(built);
    setTreeData(built);
    setTimeout(() => revealLevels(built, maxLevel), 100);
  };

  /* ---------------- Effects ---------------- */
  useEffect(() => {
    if (!data || data.length === 0) return;
    if (treeContainer.current) {
      const dimensions = treeContainer.current.getBoundingClientRect();
      setTranslate({ x: dimensions.width / 2, y: 120 });
    }
    const built = buildTree(data, rootId);
    const maxLevel = getMaxLevel(built);
    setTreeData(built);
    setTimeout(() => revealLevels(built, maxLevel), 100);
    
  }, [data, language, highlightUserId, rootId]);

  useEffect(() => {
    const onResize = () => {
      if (treeContainer.current) {
        const dimensions = treeContainer.current.getBoundingClientRect();
        setTranslate({ x: dimensions.width / 2, y: 120 });
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* ---------------- Render ---------------- */
  return (
    <>
      <Header />
      <div className="toolbar-row">
        <div className="toolbar-left">
          <button className="back-button" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>

        <div className="toolbar-center">
          <label>🌐 Language:</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>

          <label>⭐ Highlight User:</label>
          <select
            value={highlightUserId || ''}
            onChange={(e) => {
              const val = e.target.value ? Number(e.target.value) : null;
              setHighlightUserId(val);
            }}
          >
            <option value="">None</option>
            {Array.isArray(data) &&
              data.map((user) => {
                const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
                const translatedName =
                  nameMap?.[fullName]?.[language] || fullName || user.name || `#${user.id}`;
                return (
                  <option key={user.id} value={user.id}>
                    {translatedName}
                  </option>
                );
              })}
          </select>

          <label>📤 Export Subtree:</label>
          <select onChange={(e) => handleExportSubtree(e.target.value)}>
            <option value="">Full Tree</option>
            {Array.isArray(data) &&
              data.map((user) => {
                const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
                const translatedName =
                  nameMap?.[fullName]?.[language] || fullName || user.name || `#${user.id}`;
                return (
                  <option key={user.id} value={user.id}>
                    {translatedName}
                  </option>
                );
              })}
          </select>
          <button onClick={exportToPDF} className="export-btn">
            📄 Export PDF
          </button>
          <button onClick={exportToPNG} className="export-btn">
            🖼 Export PNG
          </button>
        </div>
      </div>

      <div id="tree-container" className="tree-container" ref={treeContainer}>
        {treeData && (
          <Tree
            data={treeData}
            translate={translate}
            orientation="vertical"
            renderCustomNodeElement={renderCustomNode}
            pathClassFunc={({ source }) => (source.name === '❤️' ? 'link-spouse' : 'link-child')}
            nodeSize={{ x: 200, y: 160 }}
            separation={{ siblings: 2.5, nonSiblings: 2.5 }}
            zoomable
            zoom={zoom}
            collapsible
            scaleExtent={{ min: 0.2, max: 3 }}
          />
        )}
      </div>
    </>
  );
};

export default FamilyTreeComponent;
