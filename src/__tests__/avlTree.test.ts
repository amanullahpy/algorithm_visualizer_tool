import { describe, it, expect } from 'vitest';
import {
  generateAVLInsertSteps,
  createAVLFromValues,
  AVLTreeState,
} from '@/engine/algorithms/dataStructures/avlTree';

describe('AVL Tree (Self-Balancing BST) Step Engine', () => {
  it('inserts into an empty tree and creates root', () => {
    const state: AVLTreeState = { nodes: {}, rootId: null };
    const steps = generateAVLInsertSteps(state, 50);

    expect(steps.length).toBe(1);
    const last = steps[0];
    expect(last.state.rootId).toBeDefined();
    const root = last.state.nodes[last.state.rootId!];
    expect(root.key).toBe(50);
    expect(root.height).toBe(1);
    expect(root.balanceFactor).toBe(0);
    expect(last.explanation).toContain('[1/3 What]');
    expect(last.explanation).toContain('[2/3 Why]');
    expect(last.explanation).toContain('[3/3 Next]');
  });

  it('triggers Right Rotation on Left-Left (LL) imbalance', () => {
    // Inserting 30, then 20, then 10 -> triggers Right Rotation on 30
    let state: AVLTreeState = { nodes: {}, rootId: null };
    const s1 = generateAVLInsertSteps(state, 30);
    state = s1[s1.length - 1].state;

    const s2 = generateAVLInsertSteps(state, 20);
    state = s2[s2.length - 1].state;

    const s3 = generateAVLInsertSteps(state, 10);
    const last = s3[s3.length - 1];

    // Verify LL rotation occurred
    const llStep = s3.find((s) => s.state.rotationType === 'LL');
    expect(llStep).toBeDefined();

    // After right rotate on 30, root should be 20, left is 10, right is 30
    const root = last.state.nodes[last.state.rootId!];
    expect(root.key).toBe(20);
    expect(last.state.nodes[root.leftId!].key).toBe(10);
    expect(last.state.nodes[root.rightId!].key).toBe(30);

    // Balance factors must all be in {-1, 0, 1}
    for (const node of Object.values(last.state.nodes)) {
      expect(Math.abs(node.balanceFactor)).toBeLessThanOrEqual(1);
    }
  });

  it('triggers Left Rotation on Right-Right (RR) imbalance', () => {
    // Inserting 10, 20, 30 -> triggers Left Rotation on 10
    let state: AVLTreeState = { nodes: {}, rootId: null };
    const s1 = generateAVLInsertSteps(state, 10);
    state = s1[s1.length - 1].state;

    const s2 = generateAVLInsertSteps(state, 20);
    state = s2[s2.length - 1].state;

    const s3 = generateAVLInsertSteps(state, 30);
    const last = s3[s3.length - 1];

    const rrStep = s3.find((s) => s.state.rotationType === 'RR');
    expect(rrStep).toBeDefined();

    const root = last.state.nodes[last.state.rootId!];
    expect(root.key).toBe(20);
    expect(last.state.nodes[root.leftId!].key).toBe(10);
    expect(last.state.nodes[root.rightId!].key).toBe(30);
  });

  it('triggers Left-Right (LR) double rotation', () => {
    // Inserting 30, 10, 20 -> triggers LR double rotation
    let state: AVLTreeState = { nodes: {}, rootId: null };
    state = generateAVLInsertSteps(state, 30).slice(-1)[0].state;
    state = generateAVLInsertSteps(state, 10).slice(-1)[0].state;
    const steps = generateAVLInsertSteps(state, 20);

    const lrStep = steps.find((s) => s.state.rotationType === 'LR');
    expect(lrStep).toBeDefined();

    const last = steps[steps.length - 1];
    const root = last.state.nodes[last.state.rootId!];
    expect(root.key).toBe(20);
    expect(last.state.nodes[root.leftId!].key).toBe(10);
    expect(last.state.nodes[root.rightId!].key).toBe(30);
  });

  it('triggers Right-Left (RL) double rotation', () => {
    // Inserting 10, 30, 20 -> triggers RL double rotation
    let state: AVLTreeState = { nodes: {}, rootId: null };
    state = generateAVLInsertSteps(state, 10).slice(-1)[0].state;
    state = generateAVLInsertSteps(state, 30).slice(-1)[0].state;
    const steps = generateAVLInsertSteps(state, 20);

    const rlStep = steps.find((s) => s.state.rotationType === 'RL');
    expect(rlStep).toBeDefined();

    const last = steps[steps.length - 1];
    const root = last.state.nodes[last.state.rootId!];
    expect(root.key).toBe(20);
    expect(last.state.nodes[root.leftId!].key).toBe(10);
    expect(last.state.nodes[root.rightId!].key).toBe(30);
  });

  it('builds a multi-node balanced tree and strictly maintains |BF| <= 1', () => {
    const keys = [50, 25, 75, 10, 30, 60, 90, 5, 15, 27, 55, 65, 80, 100];
    const tree = createAVLFromValues(keys);

    expect(Object.keys(tree.nodes)).toHaveLength(keys.length);
    for (const node of Object.values(tree.nodes)) {
      expect(Math.abs(node.balanceFactor)).toBeLessThanOrEqual(1);
      // Verify BST order
      if (node.leftId && tree.nodes[node.leftId]) {
        expect(tree.nodes[node.leftId].key).toBeLessThan(node.key);
      }
      if (node.rightId && tree.nodes[node.rightId]) {
        expect(tree.nodes[node.rightId].key).toBeGreaterThan(node.key);
      }
    }
  });
});
