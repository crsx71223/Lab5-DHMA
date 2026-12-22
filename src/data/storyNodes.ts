import { StoryNode, StoryNodeId } from '../types/game';

export const STORY_NODES: Record<StoryNodeId, StoryNode> = {
  start: {
    id: 'start',
    titleKey: 'story.start.title',
    textKey: 'story.start.text',
    choices: [
      {
        id: 'enter_tunnel',
        labelKey: 'story.start.choiceTunnel',
        nextNode: 'torchTunnel',
      },
      {
        id: 'check_shrine',
        labelKey: 'story.start.choiceShrine',
        nextNode: 'shrine',
      },
    ],
  },
  shrine: {
    id: 'shrine',
    titleKey: 'story.shrine.title',
    textKey: 'story.shrine.text',
    choices: [
      {
        id: 'drink_potion',
        labelKey: 'story.shrine.choiceDrink',
        nextNode: 'torchTunnel',
        effect: { hpDelta: 15 },
      },
      {
        id: 'pack_potion',
        labelKey: 'story.shrine.choicePack',
        nextNode: 'torchTunnel',
        effect: { addItem: 'potion' },
      },
    ],
  },
  torchTunnel: {
    id: 'torchTunnel',
    titleKey: 'story.torchTunnel.title',
    textKey: 'story.torchTunnel.text',
    choices: [
      {
        id: 'fight_goblin',
        labelKey: 'story.torchTunnel.choiceFight',
        nextNode: 'combat',
        effect: { hpDelta: -25 },
      },
      {
        id: 'sneak_goblin',
        labelKey: 'story.torchTunnel.choiceSneak',
        nextNode: 'vault',
        effect: { hpDelta: -10, addItem: 'rustyKey' },
      },
    ],
  },
  combat: {
    id: 'combat',
    titleKey: 'story.combat.title',
    textKey: 'story.combat.text',
    choices: [
      {
        id: 'take_key',
        labelKey: 'story.combat.choiceLoot',
        nextNode: 'vault',
        effect: { addItem: 'rustyKey' },
      },
    ],
  },
  vault: {
    id: 'vault',
    titleKey: 'story.vault.title',
    textKey: 'story.vault.text',
    choices: [
      {
        id: 'unlock_chest',
        labelKey: 'story.vault.choiceUnlock',
        nextNode: 'endingVictory',
        requiredItem: 'rustyKey',
        effect: { removeItem: 'rustyKey', addItem: 'ancientRelic' },
      },
      {
        id: 'force_chest',
        labelKey: 'story.vault.choiceForce',
        nextNode: 'endingCursed',
        effect: { hpDelta: -30 },
      },
    ],
  },
  endingVictory: {
    id: 'endingVictory',
    titleKey: 'story.endingVictory.title',
    textKey: 'story.endingVictory.text',
    choices: [],
    isEnding: true,
  },
  endingCursed: {
    id: 'endingCursed',
    titleKey: 'story.endingCursed.title',
    textKey: 'story.endingCursed.text',
    choices: [],
    isEnding: true,
  },
  endingDefeat: {
    id: 'endingDefeat',
    titleKey: 'story.endingDefeat.title',
    textKey: 'story.endingDefeat.text',
    choices: [],
    isEnding: true,
  },
};