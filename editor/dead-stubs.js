import { deadStubSettings, deadStubLimits, deadStubDefaults } from '../src/dead-stub-settings.js'
import { slider } from './controls.js'
import { svg } from './icons.js'
import { assetKind } from '../src/catalog.js'
import { presets } from '../src/rules.js'

export function supportsDeadStubs(model) {
  return (
    assetKind[model.species] === 'tree' &&
    !model.branchSketch?.trunk &&
    !['frond', 'pleated', 'paddle', 'fern'].includes(presets[model.species].shape)
  )
}

export function deadStubsFromURL(params) {
  if (!params.has('deadStubs')) return
  const settings = {}
  for (const key of Object.keys(deadStubLimits)) {
    const param = 'deadStub' + key[0].toUpperCase() + key.slice(1)
    if (params.has(param)) settings[key] = Number(params.get(param))
  }
  if (params.has('deadStubScale') && settings.length == null)
    settings.scale = Number(params.get('deadStubScale'))
  try {
    return deadStubSettings(Object.keys(settings).length ? settings : true)
  } catch {
    return undefined
  }
}

export function deadStubPanel(root, target, { change, begin, commit }) {
  const panel = document.createElement('section')
  panel.className = 'growth'
  panel.innerHTML = `<button class="growthToggle" role="switch" id="deadStubs" aria-checked="${!!target.deadStubs}">${svg('GitFork')}Dead stubs<span></span></button><div class="site"></div>`
  root.append(panel)
  const toggle = panel.firstElementChild,
    site = panel.lastElementChild
  const draft = { ...(target.deadStubs ?? deadStubDefaults) }
  delete draft.scale
  if (draft.length == null) draft.length = deadStubDefaults.length
  const refresh = {}
  site.hidden = !target.deadStubs
  toggle.onclick = () => {
    begin?.()
    site.hidden = !site.hidden
    toggle.setAttribute('aria-checked', String(!site.hidden))
    if (site.hidden) delete target.deadStubs
    else target.deadStubs = { ...draft }
    change(true)
  }
  function set(key, value, done) {
    if (done && draft[key] !== value) begin?.()
    draft[key] = value
    if (draft.low > draft.high) {
      if (key === 'low') draft.high = draft.low
      else draft.low = draft.high
      refresh[key === 'low' ? 'high' : 'low']()
    }
    target.deadStubs = { ...draft }
    change(done)
  }
  for (const [key, name, step, unit, multiplier] of [
    ['amount', 'Amount', 1, '%', 100],
    ['low', 'Lowest on bole', 1, '%', 100],
    ['high', 'Highest on bole', 1, '%', 100],
    ['length', 'Length', 1, '%', 100],
    ['thickness', 'Thickness', 1, '%', 100],
    ['taper', 'Taper', 1, '%', 100],
    ['variation', 'Variation', 1, '%', 100],
  ]) {
    refresh[key] = slider(
      site,
      name,
      key,
      step,
      unit,
      draft,
      deadStubLimits[key],
      (v, done) => set(key, +v, done),
      begin,
      commit,
      undefined,
      multiplier,
    )
  }
}
