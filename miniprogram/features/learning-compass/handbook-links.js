// Exact Feishu wiki tokens for the 15 imported guides in the website's
// content/survival-handbook.json. This catalogue derives each guide ID from
// its lowercased token. Do not map arbitrary Feishu documents by that rule.
const handbookWikiTokens = new Set([
  'O36Dw5fQVibzsnkx4ptcZreDnAf',
  'CTbewzW3OiapiWkc4lQcvAGAnzh',
  'BjUIw4n3hi3oaLkAt1rcVKDinFe',
  'EzoUwZS0hibTx0kitixckQyOnjc',
  'ZRyWwxGYqinH3ak8zavcc6k7nme',
  'WXWCwtRL8ih2Z9k1FeKc4lDEnsf',
  'NekYwQK5GiAk28k8cwPcoQKanJb',
  'Pu3WwiC5biZpgpkzi9hcTkutnGe',
  'FTn9wyjGfi07WZk18qccMw99nje',
  'GPDYwXJnJiQc1SkofVscNCHjnlh',
  'KoSQwrWxVinInKkxHRXcWsJMnkd',
  'F2wiwWmkeieauckldzicygtCnPC',
  'EJumwv42Fi6GMRkmTvecuhBjnde',
  'Wofzw9rO6iuMzokAoXNclFC3ntf',
  'OJYzw6OMEi3Zo0k5Z51cK9SAnxg'
])

const importedHandbookIds = new Set(Array.from(handbookWikiTokens, token => 'handbook-' + token.toLowerCase()))

function guideIdForHandbookSource(href) {
  const source = /^https:\/\/nankai\.feishu\.cn\/wiki\/([A-Za-z0-9]+)\/?(?:[?#][^\s<>]*)?$/.exec(href)
  return source && handbookWikiTokens.has(source[1]) ? 'handbook-' + source[1].toLowerCase() : ''
}

function isImportedHandbook(id) { return importedHandbookIds.has(id) }

module.exports = { guideIdForHandbookSource, isImportedHandbook }
