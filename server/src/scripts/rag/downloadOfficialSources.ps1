$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '../../../..')).Path
$docsRoot = Join-Path $repoRoot 'server/data/docs'
$stagingRoot = Join-Path $repoRoot '.tmp-doc-sources/downloads'
$retrievedAt = '2026-11-30'

$sources = @(
  @{ key = 'vitest'; repo = 'vitest-dev/vitest'; revision = 'bd476b8da294375e51e158ac219f50d6d958b072'; version = 'commit bd476b8'; license = 'MIT'; licensePath = 'LICENSE'; pages = @('docs/guide/index.md', 'docs/guide/features.md', 'docs/guide/mocking.md') },
  @{ key = 'playwright'; repo = 'microsoft/playwright'; revision = 'f1b88380ff01eeb677a8779caacbdd274aae819b'; version = 'commit f1b8838'; license = 'Apache-2.0'; licensePath = 'LICENSE'; pages = @('docs/src/intro-js.md', 'docs/src/writing-tests-js.md', 'docs/src/locators.md', 'docs/src/test-assertions-js.md', 'docs/src/test-configuration-js.md') },
  @{ key = 'mcp'; repo = 'modelcontextprotocol/specification'; revision = '1f91d4918d3ac1bcba1ecfa06832c2ef1429994c'; version = '2026-07-28'; license = 'See LICENSE (specification Apache-2.0; other documentation CC-BY-4.0)'; licensePath = 'LICENSE'; pages = @('docs/specification/2026-07-28/index.mdx', 'docs/specification/2026-07-28/architecture/index.mdx', 'docs/specification/2026-07-28/server/tools.mdx', 'docs/specification/2026-07-28/server/resources.mdx', 'docs/specification/2026-07-28/server/prompts.mdx', 'docs/specification/2026-07-28/basic/transports/streamable-http.mdx', 'docs/specification/2026-07-28/basic/authorization/index.mdx') },
  @{ key = 'langchain-js'; repo = 'langchain-ai/docs'; revision = 'ba020fb8603ab6480628cad12ef7605a36f89f21'; version = 'commit ba020fb'; license = 'MIT'; licensePath = 'LICENSE'; pages = @('src/oss/langchain/overview.mdx', 'src/oss/langchain/models.mdx', 'src/oss/langchain/agents.mdx', 'src/oss/langchain/retrieval.mdx') },
  @{ key = 'langgraph-js'; repo = 'langchain-ai/docs'; revision = 'ba020fb8603ab6480628cad12ef7605a36f89f21'; version = 'commit ba020fb'; license = 'MIT'; licensePath = 'LICENSE'; pages = @('src/oss/langgraph/overview.mdx', 'src/oss/langgraph/graph-api-state.mdx', 'src/oss/langgraph/graph-api-nodes.mdx', 'src/oss/langgraph/persistence.mdx', 'src/oss/langgraph/streaming.mdx') },
  @{ key = 'typescript-en'; repo = 'microsoft/TypeScript-Website'; revision = 'bfee36f956e2f15cc48b5a10516dfd857a1607ba'; version = 'commit bfee36f'; license = 'MIT'; licensePath = 'LICENSE'; pages = @('packages/documentation/copy/en/handbook-v2/Modules.md', 'packages/documentation/copy/en/handbook-v2/Narrowing.md') },
  @{ key = 'python'; repo = 'python/cpython'; revision = 'ebf955df7a89ed0c7968f79faec1de49f61ed7cb'; version = '3.14.0'; license = 'Python Software Foundation License'; licensePath = 'LICENSE'; pages = @('Doc/tutorial/introduction.rst', 'Doc/tutorial/controlflow.rst', 'Doc/library/asyncio.rst') },
  @{ key = 'java'; repo = 'openjdk/jdk'; revision = '6c48f4ed707bf0b15f9b6098de30db8aae6fa40f'; version = 'JDK 25+36'; license = 'GPL-2.0 with Classpath Exception; see LICENSE'; licensePath = 'LICENSE'; pages = @('src/java.base/share/classes/java/lang/package-info.java', 'src/java.base/share/classes/java/util/stream/package-info.java', 'src/java.base/share/classes/java/util/concurrent/package-info.java') },
  @{ key = 'go'; repo = 'golang/website'; revision = 'f9824da7097d4b1780b46fbda5409788a7b5679c'; version = 'commit f9824da'; license = 'BSD-3-Clause'; licensePath = 'LICENSE'; pages = @('_content/doc/modules/developing.md', '_content/doc/modules/managing-dependencies.md', '_content/doc/tutorial/database-access.md') },
  @{ key = 'rust'; repo = 'rust-lang/book'; revision = 'c976903459e37407cfa6964530ea3469957b3549'; version = 'commit c976903'; license = 'MIT OR Apache-2.0'; licensePath = 'LICENSE-MIT'; pages = @('src/ch04-01-what-is-ownership.md', 'src/ch04-02-references-and-borrowing.md', 'src/ch09-02-recoverable-errors-with-result.md', 'src/ch16-01-threads.md') },
  @{ key = 'postgresql'; repo = 'postgres/postgres'; revision = 'REL_18_1'; version = '18.1'; license = 'PostgreSQL License'; licensePath = 'COPYRIGHT'; pages = @('doc/src/sgml/indices.sgml', 'doc/src/sgml/mvcc.sgml', 'doc/src/sgml/perform.sgml') },
  @{ key = 'docker'; repo = 'docker/docs'; revision = '082c747475901b4c79085935f01c1c3041919acd'; version = 'commit 082c747'; license = 'Apache-2.0'; licensePath = 'LICENSE'; pages = @('content/manuals/build/concepts/dockerfile.md', 'content/manuals/build/concepts/overview.md', 'content/manuals/compose/intro/compose-application-model.md') },
  @{ key = 'openapi'; repo = 'OAI/OpenAPI-Specification'; revision = '3.1.1'; version = '3.1.1'; license = 'Apache-2.0'; licensePath = 'LICENSE'; pages = @('versions/3.1.1.md') }
)

function Get-OfficialFile($source, $path, $destination) {
  $url = "https://raw.githubusercontent.com/$($source.repo)/$($source.revision)/$path"
  $parent = Split-Path $destination -Parent
  New-Item -ItemType Directory -Path $parent -Force | Out-Null
  & curl.exe --ssl-no-revoke --fail --location --silent --show-error --retry 5 --retry-all-errors --retry-delay 1 --max-time 40 --output $destination $url
  if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $destination) -or (Get-Item -LiteralPath $destination).Length -eq 0) {
    throw "Download failed: $url"
  }
  return $url
}

New-Item -ItemType Directory -Path $stagingRoot -Force | Out-Null
foreach ($source in $sources) {
  $target = Join-Path $docsRoot $source.key
  if (Test-Path -LiteralPath $target) {
    Write-Output "$($source.key): existing directory; skipped"
    continue
  }
  $stage = Join-Path $stagingRoot $source.key
  New-Item -ItemType Directory -Path $stage -Force | Out-Null
  try {
    $licenseUrl = Get-OfficialFile $source $source.licensePath (Join-Path $stage 'LICENSE.source.txt')
    $pages = @()
    foreach ($path in $source.pages) {
      $localPath = $path.Replace('/', [IO.Path]::DirectorySeparatorChar)
      $file = Join-Path $stage $localPath
      $url = Get-OfficialFile $source $path $file
      $pages += [ordered]@{
        localPath = $path
        originalUrl = $url
        sourceUrl = $url
        language = 'en'
        version = $source.version
        revision = $source.revision
        retrievedAt = $retrievedAt
        sha256 = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant()
        license = $source.license
        licenseUrl = $licenseUrl
      }
    }
    [ordered]@{ key = $source.key; repo = $source.repo; pages = $pages } |
      ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $stage 'manifest.json') -Encoding UTF8
    Move-Item -LiteralPath $stage -Destination $target
    Write-Output "$($source.key): saved $($pages.Count) pages"
  } catch {
    Write-Output "$($source.key): NOT SAVED - $($_.Exception.Message)"
  }
}
