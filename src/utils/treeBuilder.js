export function buildFamilyTree(relationships) {
  if (!relationships || relationships.length === 0) return null;

  const nodes = new Map();
  const childToParent = new Map();

  relationships.forEach((rel) => {
    const sourceId = rel.sourceId;
    const targetId = rel.targetId;

    if (!nodes.has(sourceId)) {
      nodes.set(sourceId, { id: sourceId, name: rel.sourceName, children: [] });
    }

    if (!nodes.has(targetId)) {
      nodes.set(targetId, { id: targetId, name: rel.targetName, children: [] });
    }

    // Add child to source
    nodes.get(sourceId).children.push(nodes.get(targetId));

    // Track child-parent
    childToParent.set(targetId, sourceId);
  });

  // Find root (a node who is never a child)
  const possibleRoots = [...nodes.keys()].filter(id => !childToParent.has(id));
  const trees = possibleRoots.map(rootId => nodes.get(rootId));

  // If multiple roots, create dummy root
  if (trees.length > 1) {
    return {
      name: "Family Root",
      children: trees
    };
  }

  return trees[0];
}
