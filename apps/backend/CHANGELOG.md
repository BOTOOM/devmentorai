## [1.13.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.12.0...backend-v1.13.0) (2026-12-30)

### Features

* **backend:** migrate to Copilot SDK v2 ([f8c8c1f](https://github.com/BOTOOM/devmentorai/commit/f8c8c1f989d682d1249009f3476fdf01f378d4a3))

### Bug Fixes

* **backend:** preserve context when model switch compacts ([ff3f6bb](https://github.com/BOTOOM/devmentorai/commit/ff3f6bbeebbcf3f9e9288afbd712cab24dc981f8))
* **docker:** keep Copilot CLI for device login ([f8478b9](https://github.com/BOTOOM/devmentorai/commit/f8478b9a868e44a468aced75c6b86251449471a7))
* **docker:** repair Copilot version detection ([44a24c0](https://github.com/BOTOOM/devmentorai/commit/44a24c0c428e42c4f51d131a2fc0182437129c6b))
* install npm compatible with trusted publishing ([4199ed4](https://github.com/BOTOOM/devmentorai/commit/4199ed488e4e6db3c1d83c605b401e366b10831a))
* normalize quick action model when saving settings ([3719d08](https://github.com/BOTOOM/devmentorai/commit/3719d08438195db2e48fc90b09714ef96d3ee159))
* update deprecated Copilot quick action models ([cd69ade](https://github.com/BOTOOM/devmentorai/commit/cd69aded3e6e86da4260539d6842cae54fdc9b27))

## [1.12.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.11.1...backend-v1.12.0) (2026-12-27)

### Features

* modernize extension interface ([1c15832](https://github.com/BOTOOM/devmentorai/commit/1c158326e6f289cfde9da5e0de1308885fddd8d1))

### Bug Fixes

* enforce draft image limit across async attachments ([8244a98](https://github.com/BOTOOM/devmentorai/commit/8244a98deda95aff5689d3f8abeffc2aa7da05e2))
* **extension:** remove redundant tabs permission ([5c55d7e](https://github.com/BOTOOM/devmentorai/commit/5c55d7e04c35bfa44dae906d2b38b725514f8546))
* keep floating response actions visible ([4d5e413](https://github.com/BOTOOM/devmentorai/commit/4d5e413bc247d713602bcd5f762ee52c550fa128))

### Maintenance

* **release:** extension v1.11.1 [skip ci] ([354c851](https://github.com/BOTOOM/devmentorai/commit/354c8519f6865b46d5d851c309e0c476e36d65f0))
* **release:** extension v1.12.0 [skip ci] ([8064bbe](https://github.com/BOTOOM/devmentorai/commit/8064bbe8e588853b06f0166a41b36e36b63eb6a3))
* **release:** extension v1.12.1 [skip ci] ([b7823af](https://github.com/BOTOOM/devmentorai/commit/b7823afc846eb5d5ad95ed06f8da65538c1728a9))

## [1.11.1](https://github.com/BOTOOM/devmentorai/compare/backend-v1.11.0...backend-v1.11.1) (2026-12-15)

### Bug Fixes

* preserve GitHub token precedence ([b6488e9](https://github.com/BOTOOM/devmentorai/commit/b6488e999b7005e35cd249ab62bc8b7ad4056136))
* restore Copilot runtime compatibility ([0865646](https://github.com/BOTOOM/devmentorai/commit/08656464c69dd67bb0db7fabc8dd0389b57d3668))
* sanitize Copilot initialization errors ([4b82da8](https://github.com/BOTOOM/devmentorai/commit/4b82da87207625efa857b433295719fb83126542))

### Maintenance

* **release:** extension v1.11.0 [skip ci] ([2221b0f](https://github.com/BOTOOM/devmentorai/commit/2221b0fdc6e698bbff4a558adb85cc8160af91ee))

## [1.11.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.10.1...backend-v1.11.0) (2026-10-08)

### Features

* **quick-actions:** use reasoning effort none by default when supported ([70e8e35](https://github.com/BOTOOM/devmentorai/commit/70e8e35473af0bdcabeb6ac198d4954556d2b0ea))

### Bug Fixes

* **backend:** report the real package version in CLI --version ([8fa1716](https://github.com/BOTOOM/devmentorai/commit/8fa17168b29f0b5a98b21d3e8a883d68b0941396))
* **backend:** require Node.js 22.12+ in doctor check ([63c0115](https://github.com/BOTOOM/devmentorai/commit/63c011543733159f1124fecaa121bc0fda2f8f7d))
* **deps:** address review findings ([1b9e74b](https://github.com/BOTOOM/devmentorai/commit/1b9e74bc628e8450918ee7afedbad7db59b2bb04))
* **deps:** resolve migration compatibility issues ([51a6756](https://github.com/BOTOOM/devmentorai/commit/51a6756aa60d222bc9e9d09d9bb7a79852e372e8))
* **docker:** resolve one token for SDK and CLI, pin CLI to lockfile version ([488ea3f](https://github.com/BOTOOM/devmentorai/commit/488ea3f6e3f9d3579015d73ff0c86af4dc51800e))
* **docker:** use device-code flow for copilot login inside the container ([20fdd55](https://github.com/BOTOOM/devmentorai/commit/20fdd55f1bba72806b4cdb167eea1ee8f62555bc))
* **extension:** restore flex-shrink in selection toolbar CSS ([15d2a83](https://github.com/BOTOOM/devmentorai/commit/15d2a8394378dcd084b37eba73aa2f9d3a4adaa3))
* **quick-actions:** apply reasoning effort across sessions ([b64f0f6](https://github.com/BOTOOM/devmentorai/commit/b64f0f6c2a214a440d165095e2e93690eb4ff519))
* **release:** pin conventionalcommits preset to v9 for release-notes-generator ([93f8f45](https://github.com/BOTOOM/devmentorai/commit/93f8f4527e60ab9ec0e6c9fdeae891e7f773cceb))
* **website:** fix /features mobile overflow and theme toggle hydration mismatch ([b9a1947](https://github.com/BOTOOM/devmentorai/commit/b9a19478da3f91df90f049d1dc1ea30c6dc54262))
* **website:** keep code blocks inside the layout on mobile and fix dark callouts ([0b568bb](https://github.com/BOTOOM/devmentorai/commit/0b568bb23c4b09335d10e2c13be61e23031469b1))

### Documentation

* **backend:** add Windows install guidance ([a29c7e3](https://github.com/BOTOOM/devmentorai/commit/a29c7e3c117e06c5b27bbb359e5983527ea4f2e8))
* **backend:** restart the server after a Windows global update ([8f7d322](https://github.com/BOTOOM/devmentorai/commit/8f7d3221431670af12a164a8f5ab4be3ceb490fd))
* **docker:** cross-platform setup guide with token and device login ([f8bdb76](https://github.com/BOTOOM/devmentorai/commit/f8bdb76ab6dc59754c10f9f080c784446802916f))
* require Node.js 22.12+ ([b2b14b9](https://github.com/BOTOOM/devmentorai/commit/b2b14b9bd4f13e2d4f2abcfc14ccac305565a3b4))
* **website:** add changelog entries for ext 1.9.0 and backend 1.9.0/1.10.0 ([f47ed52](https://github.com/BOTOOM/devmentorai/commit/f47ed52a97fe5fe1093599195e298e953cf9c98e))
* **website:** add changelog entries for ext 1.9.0 and backend 1.9.0/1.10.0 ([f5f2a3c](https://github.com/BOTOOM/devmentorai/commit/f5f2a3ca497034e74df39f05cf08261e412efd5f))
* **website:** document 1.10.1 releases, Docker backend, and install options ([b84067b](https://github.com/BOTOOM/devmentorai/commit/b84067b965b29da4f991091cce97d819d01cfa4a))
* **website:** fix native host PowerShell path and Copilot CLI package name ([85635a5](https://github.com/BOTOOM/devmentorai/commit/85635a55bce0b8cfdd6867392ba1130ad5605a64))

### Maintenance

* **backend:** update Copilot CLI and SDK ([0dfefed](https://github.com/BOTOOM/devmentorai/commit/0dfefed681b50cdfd947878e618991327af15821))
* **backend:** upgrade runtime dependencies and Zod 4 ([5e5147b](https://github.com/BOTOOM/devmentorai/commit/5e5147b995f3c147d04ff32334ad5c441a8a8cf8))
* **extension:** migrate to Tailwind CSS 4 ([fed46bc](https://github.com/BOTOOM/devmentorai/commit/fed46bcb0d8d2d0550e025c730b8af286ef468bb))
* **extension:** update non-Tailwind dependencies ([58184a7](https://github.com/BOTOOM/devmentorai/commit/58184a7e4bbcb21159c50a39c02a6b2e3ea82cf3))
* **release:** extension v1.10.1 [skip ci] ([704a0b9](https://github.com/BOTOOM/devmentorai/commit/704a0b90eb092a4c2deead7874bfe5f5f4af2e9c))
* **shared:** restore generated entrypoint ([5d718db](https://github.com/BOTOOM/devmentorai/commit/5d718db0e960b4994e81b2c528304e2ab91e55ec))
* **tooling:** migrate Biome configuration to v2 ([6a9bd51](https://github.com/BOTOOM/devmentorai/commit/6a9bd51e1a441346d5bc766226de949a59939884))
* **tooling:** update TypeScript, Biome, and release tools ([9ea2485](https://github.com/BOTOOM/devmentorai/commit/9ea2485ec6dd342fe201c296d02dc26c6f6e0850))
* **website:** update dependencies and replace GitHub icons ([257964d](https://github.com/BOTOOM/devmentorai/commit/257964dfc40a393f669b320d558bad6077d6253c))

## [1.10.1](https://github.com/BOTOOM/devmentorai/compare/backend-v1.10.0...backend-v1.10.1) (2026-10-02)

### Bug Fixes

* **backend:** return newest messages first page ([c09f684](https://github.com/BOTOOM/devmentorai/commit/c09f6843f2189542971809ac1cd08e116578c873))
* **extension:** ignore stale message reloads, page all sessions, refresh sessions silently ([a69f294](https://github.com/BOTOOM/devmentorai/commit/a69f294b10e718a536952d9e37cbbf329538dab1))
* **extension:** refresh side panel after quick actions ([c9dafeb](https://github.com/BOTOOM/devmentorai/commit/c9dafeb60cea1c5ed67b3a5ac5167acb4f1bed0c))

### Maintenance

* **release:** extension v1.10.0 [skip ci] ([7655695](https://github.com/BOTOOM/devmentorai/commit/7655695426a609ccdaaa0f63012c09987181ea8f))

## [1.10.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.9.0...backend-v1.10.0) (2026-10-02)

### Features

* **backend:** add injectable native host streaming ([86cc28d](https://github.com/BOTOOM/devmentorai/commit/86cc28d9471378438aac60b4f8bdaf9b8ce6eaa2))
* **backend:** ship native messaging host and register it on Windows ([1aad9e8](https://github.com/BOTOOM/devmentorai/commit/1aad9e853afb1fbc08ef1790169e65f62758d3ca))
* **extension:** route API calls through native messaging ([f22389d](https://github.com/BOTOOM/devmentorai/commit/f22389d1988637e06e21de25f8658d3e70c92f27))

### Bug Fixes

* **backend:** keep native host stdout reserved for protocol frames ([3f429e0](https://github.com/BOTOOM/devmentorai/commit/3f429e0b50ca93fee1dc2d2fbb9a7e626c99b825))
* **backend:** stop server.js import from auto-starting HTTP ([761f30f](https://github.com/BOTOOM/devmentorai/commit/761f30ff4477b9afdd82eaaa86e8193e6e2bfa52))
* **extension:** release native port once pending calls finish ([c6119c1](https://github.com/BOTOOM/devmentorai/commit/c6119c153c3ab248331a25b8dfe552075e2e784c))
* preserve native stream text and release idle connections ([aec7e84](https://github.com/BOTOOM/devmentorai/commit/aec7e8457dc87bfb0ae5115ce400eca49cae828d))

## [1.9.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.8.0...backend-v1.9.0) (2026-10-02)

### Features

* **extension:** auto-resizing chat input and Markdown message rendering ([ed9f54c](https://github.com/BOTOOM/devmentorai/commit/ed9f54c13a59c9eb769bd10a4146900cfbcbab9f))

### Bug Fixes

* **backend:** resolve daemon entry path on Windows ([944f74a](https://github.com/BOTOOM/devmentorai/commit/944f74a5ae66eb2b29a8acd6303a23af20641f81))
* **backend:** ship native messaging host in published package ([c3fa66e](https://github.com/BOTOOM/devmentorai/commit/c3fa66e2811698fce6d85a4dab5e1aa74e75c9d8))
* **extension:** contain long code lines within chat bubble ([24e4a7c](https://github.com/BOTOOM/devmentorai/commit/24e4a7c32367c60faf80051190c23bcf591130ea))

### Documentation

* **website:** document ext/backend v1.7.0-v1.8.0 releases in changelog ([fbb4c39](https://github.com/BOTOOM/devmentorai/commit/fbb4c39e5bafc1163f32b89b2b7f392d7028430d))

### Maintenance

* **release:** extension v1.8.0 [skip ci] ([a164937](https://github.com/BOTOOM/devmentorai/commit/a1649373abc39d4e841faf01ddf723b00c2cc654))
* **release:** extension v1.9.0 [skip ci] ([6fa219f](https://github.com/BOTOOM/devmentorai/commit/6fa219f6a4f904a52e663a927eef7d3b49cbf1c7))

## [1.8.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.7.2...backend-v1.8.0) (2026-07-06)

### Features

* **backend:** accept 'none' reasoning effort and normalize for Copilot SDK ([9e96a0a](https://github.com/BOTOOM/devmentorai/commit/9e96a0a09b5ca722261b9c042dc307658b52b040))
* **backend:** validate Copilot model availability ([72bf2be](https://github.com/BOTOOM/devmentorai/commit/72bf2be4a6e4da41dce9ebb9ae49e5dbc721186e))
* **extension:** add MAI-Code-1-Flash model and reasoning-effort metadata ([2ea71ff](https://github.com/BOTOOM/devmentorai/commit/2ea71ffb653f3322d68edac1fea1a054f5d535ec))
* **extension:** add quick action model catalog cache ([46855bc](https://github.com/BOTOOM/devmentorai/commit/46855bc6e9ee845840cbf4898eaa4975ee1f99e9))
* **extension:** resolve quick action models dynamically ([eb3ac12](https://github.com/BOTOOM/devmentorai/commit/eb3ac12590b6cfe8c7baa50f2912d4a00c8be4a0))
* **shared:** add 'none' reasoning effort level ([f7cd206](https://github.com/BOTOOM/devmentorai/commit/f7cd206910998a74b8b130b112c402259d9cca87))

### Bug Fixes

* **deps:** scope minimatch security override to exclude multimatch ([58750f4](https://github.com/BOTOOM/devmentorai/commit/58750f465e0f37133369a2cfa426f87f8e8243bb))

### Documentation

* document quick action model cache ([9c3cb41](https://github.com/BOTOOM/devmentorai/commit/9c3cb41da31768c7c3171989b2b7725c0ac92699))

### Maintenance

* **shared:** add model provider metadata ([fd5eb94](https://github.com/BOTOOM/devmentorai/commit/fd5eb94de79d15fc9a0958feb85541f2d2d8f44d))

## [1.7.2](https://github.com/BOTOOM/devmentorai/compare/backend-v1.7.1...backend-v1.7.2) (2026-06-24)

### Bug Fixes

* **backend:** resolve copilot cli path robustly using platform-specific packages in pnpm monorepo ([854792b](https://github.com/BOTOOM/devmentorai/commit/854792b685f61b48224619f860237fe27873ea1c))
* **deps:** change global ajv override to targeted eslint>ajv to prevent downgrading fastify ajv v8 ([c5912ca](https://github.com/BOTOOM/devmentorai/commit/c5912caee3c328fa1da94032bbac100b5c62de40))

### Maintenance

* **release:** extension v1.7.1 [skip ci] ([30b76dc](https://github.com/BOTOOM/devmentorai/commit/30b76dcffe3978a5f5466ca20420f808ce4bcd0d))

## [1.7.1](https://github.com/BOTOOM/devmentorai/compare/backend-v1.7.0...backend-v1.7.1) (2026-06-24)

### Maintenance

* **deps:** update dependencies and security overrides to mitigate 99 vulnerabilities ([ec3bc93](https://github.com/BOTOOM/devmentorai/commit/ec3bc93b43012d84fb06d7501a19cddc2325db02))
* **release:** extension v1.7.0 [skip ci] ([7a4b5a0](https://github.com/BOTOOM/devmentorai/commit/7a4b5a07d268de5608ef69daaab49e42a2bbd498))

## [1.7.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.6.0...backend-v1.7.0) (2026-06-24)

### Features

* **backend:** support GITHUB_TOKEN or COPILOT_TOKEN environment variable for authentication ([df4d7c6](https://github.com/BOTOOM/devmentorai/commit/df4d7c65aa4af101eb5b9e3d5d5e7798a2ff8b04))
* **extension:** add models constants and quick action defaults ([591319b](https://github.com/BOTOOM/devmentorai/commit/591319b36517555e862ebc2c270604bc38c473c5))
* **shared:** migrate default model from deprecated gpt-4.1 to gpt-5-mini ([064ddc9](https://github.com/BOTOOM/devmentorai/commit/064ddc9765a0a27075627a2e0bee034851edb0c0))
* **website:** update messaging to emphasize GitHub Copilot browser companion positioning ([9ec97f8](https://github.com/BOTOOM/devmentorai/commit/9ec97f8805622e2ad94846c1cf4a369efef24ca4))

### Bug Fixes

* **backend:** resolve pnpm/tsx path resolution mismatch for @github/copilot in sdk 0.3.0 ([0a4e91b](https://github.com/BOTOOM/devmentorai/commit/0a4e91b61a8d95197b688e6897c7466742fb4925))
* **ci:** convert backend releaserc to dynamic cjs and resolve extension type mismatch ([406a535](https://github.com/BOTOOM/devmentorai/commit/406a535a9cc0b14be07253abae69ac613689e74e))
* **ci:** elevate permissions ceiling in release orchestrator ([72ffc53](https://github.com/BOTOOM/devmentorai/commit/72ffc5387399d7f99da563f205f8399acc2f6531))
* **extension:** ensure public directory files are copied to firefox build output ([1e98b3e](https://github.com/BOTOOM/devmentorai/commit/1e98b3eacf3ad2f6875ecda60cb1f856958b0665))
* **extension:** remove invalid data_collection_permissions from gecko settings ([2fb4465](https://github.com/BOTOOM/devmentorai/commit/2fb44655312cb2f03a2ad0ddf834edf856e77da7))

### Maintenance

* **release:** extension v1.6.0 [skip ci] ([2a34d3e](https://github.com/BOTOOM/devmentorai/commit/2a34d3ed2bd7495e55b135cce793998e135906be))
* **root:** add extension build and zip scripts for chrome and firefox ([06eba59](https://github.com/BOTOOM/devmentorai/commit/06eba596b543dadcd5a405e5fa9cfc2258a75bf4))
* **root:** support firefox xpi packaging and clean backend zipping ([717c3cc](https://github.com/BOTOOM/devmentorai/commit/717c3cc79313f23f1e4362793592cd3c7c6575f8))

## [1.6.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.5.0...backend-v1.6.0) (2026-04-13)

### Features

* **backend:** add reasoning effort support and improve session model switching ([1e610b9](https://github.com/BOTOOM/devmentorai/commit/1e610b9fc81053e90f4c3105f0ece88c47b8b449))
* **backend:** update CLI, native host, and services for new features ([2bc16cb](https://github.com/BOTOOM/devmentorai/commit/2bc16cb2749a667191b1725c0aebe951a0b5cdc1))
* **e2e:** add playwright runner script for automated extension rebuild ([c4a02c0](https://github.com/BOTOOM/devmentorai/commit/c4a02c0193edd6c4dae40c50afb8b1371a0e2ba5))
* **extension:** add model switch modal and reasoning effort selector ([94bc171](https://github.com/BOTOOM/devmentorai/commit/94bc171d2281e7bb5987b13a2942d3f6a6208d56))
* **shared:** add tone and reasoning effort types to session ([dada838](https://github.com/BOTOOM/devmentorai/commit/dada8384896ae5f52aba72a264c27202db16ef74))
* **website:** update components and add changelog support ([a4638c8](https://github.com/BOTOOM/devmentorai/commit/a4638c821232ae92f4740dd746389a1db6df52cc))

### Bug Fixes

* **backend:** apply Biome formatting to CLI and service files ([d98bc41](https://github.com/BOTOOM/devmentorai/commit/d98bc41ddb7126c7ab0bc517e258eeb9531f8150))
* **backend:** resolve lint issues in devops tools ([039da0e](https://github.com/BOTOOM/devmentorai/commit/039da0eff71b586a23aa3b47e1a12777adee5a9d))
* **backend:** resolve type errors and lint issues in services ([6d4fc99](https://github.com/BOTOOM/devmentorai/commit/6d4fc9975cecc588e20043e015e8d57da4056c8c))
* **backend:** resolve type errors in chat routes ([019fa17](https://github.com/BOTOOM/devmentorai/commit/019fa1768b8e1fae46101b62ff6061b69f24ffd5))
* **backend:** resolve type errors in native messaging host ([8d27175](https://github.com/BOTOOM/devmentorai/commit/8d2717534a0e95350237d335cca967ec353f646a))
* **e2e:** use node: prefixed imports for lint compliance ([9b99ff7](https://github.com/BOTOOM/devmentorai/commit/9b99ff7d2be8656b3ea42a4e9d8fb30d895f65c3))
* **extension:** build hook to copy public assets to correct output directory ([49acd2e](https://github.com/BOTOOM/devmentorai/commit/49acd2ed042cab1fd44a2217579582603fc82984))
* **extension:** resolve hook dependency and type errors in React hooks ([f9288ae](https://github.com/BOTOOM/devmentorai/commit/f9288ae852975eb26a8969113a99bfd9673fe041))
* **extension:** resolve React accessibility and lint errors in components ([7cb83c1](https://github.com/BOTOOM/devmentorai/commit/7cb83c1cde4936155680673f5b25e074a39763d8))
* **extension:** resolve type errors and accessibility issues in entry points ([5274813](https://github.com/BOTOOM/devmentorai/commit/527481364e551c6d0049425bb9c2da1e6e0a5836))
* **extension:** resolve type errors and lint issues in utility libraries ([8ec2ce4](https://github.com/BOTOOM/devmentorai/commit/8ec2ce434b175490aa242132676fc7e9598b6604))
* update pnpm-lock.yaml to match package.json changes ([13db45d](https://github.com/BOTOOM/devmentorai/commit/13db45db65c3f0321572bce6e7d1d0bb7f512e7f))

### Refactoring

* **extension:** reorganize imports and update components for new features ([0424e9b](https://github.com/BOTOOM/devmentorai/commit/0424e9b96c49e2646ec5ab265f3dadf8ce3f2df7))

### Maintenance

* add biome configuration and update backend release workflow ([4ad189b](https://github.com/BOTOOM/devmentorai/commit/4ad189bea3059729a79ec901a5bb42f3a69789a3))
* add filtered lint and typecheck scripts to root package.json ([1db1431](https://github.com/BOTOOM/devmentorai/commit/1db1431dc19be247b2854aff06218af2240ef5f8))
* apply Biome formatting to configuration files ([38af949](https://github.com/BOTOOM/devmentorai/commit/38af949a959866cfa9f8f84648aa586f2de17599))
* apply Biome formatting to scripts ([6315fd7](https://github.com/BOTOOM/devmentorai/commit/6315fd71767f91f53a1809f01730e9672122e1e1))
* ignore TypeScript declaration files in gitignore ([1d03ea0](https://github.com/BOTOOM/devmentorai/commit/1d03ea076f972f154026d1d7e19d3db830989189))
* **shared:** apply Biome formatting to shared package files ([4e0b44f](https://github.com/BOTOOM/devmentorai/commit/4e0b44f897a2ba74c12a9c706e3d3678245b3a44))

## [1.5.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.4.1...backend-v1.5.0) (2026-03-18)

### Features

* **backend:** add ESM require polyfill and SonarQube MCP integration guidelines ([f54773d](https://github.com/BOTOOM/devmentorai/commit/f54773d89b9e9e711701a09e5d02114d509b3226))

### Bug Fixes

* **backend:** update @github/copilot-sdk to 0.1.32 to support protocol version 3 ([fc2cce9](https://github.com/BOTOOM/devmentorai/commit/fc2cce9bab95a8aa2b6dad84cb2eddea05f33aab))

## [1.4.1](https://github.com/BOTOOM/devmentorai/compare/backend-v1.4.0...backend-v1.4.1) (2026-03-17)

### Bug Fixes

* **backend:** bundle @github/copilot-sdk to fix strict ESM module resolution in Node 20+ ([6045f0f](https://github.com/BOTOOM/devmentorai/commit/6045f0fcdeee9937ffca20e74338b848fe9105c2))

## [1.4.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.3.0...backend-v1.4.0) (2026-03-06)

### Features

* **extension:** add parallel image upload capability to API client ([3ce536f](https://github.com/BOTOOM/devmentorai/commit/3ce536f81ed7bf7d598a17b89739c15b145dd522))
* **extension:** enhance chat UI for image attachments and error reporting ([60ca515](https://github.com/BOTOOM/devmentorai/commit/60ca515465b0033a725911d3e5bcdc5221528db4))
* **extension:** implement pre-upload image workflow in chat service ([eb73def](https://github.com/BOTOOM/devmentorai/commit/eb73def104050cd55b7ebfa19de3fc2d336a661e))
* **extension:** improve screenshot quality and deprecate full-page capture ([eb20dc5](https://github.com/BOTOOM/devmentorai/commit/eb20dc58ae2101165b26fb1dd8cb4e978063bf3c))
* **extension:** update extension entrypoints and sidepanel with image support ([34138c9](https://github.com/BOTOOM/devmentorai/commit/34138c93182c325aab2e2788b58c27d524c46f0c))

### Bug Fixes

* **extension:** resolve TS type mismatch and unused parameter in screenshot handling ([f0d96fa](https://github.com/BOTOOM/devmentorai/commit/f0d96fa9428f2d784dd3341aa6deaed82312edef))

### Maintenance

* **deps:** bump fastify from 5.7.4 to 5.8.1 ([b38d3c4](https://github.com/BOTOOM/devmentorai/commit/b38d3c43651b293061f1faa9555c942328a9a754))
* **release:** extension v1.5.0 [skip ci] ([b0199ff](https://github.com/BOTOOM/devmentorai/commit/b0199ff8f0f5526e3fb671c73c1f966a0aa39b93))

## [1.3.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.2.3...backend-v1.3.0) (2026-02-27)

### Features

* **backend:** add fetch_url tool for reading public web content ([bf2510f](https://github.com/BOTOOM/devmentorai/commit/bf2510f69ee5c9cf66eb9c16195e512339e18ae5))
* **backend:** add image pre-upload support and update chat schemas ([955e367](https://github.com/BOTOOM/devmentorai/commit/955e367a1d1c7fec53f172f55f3a8b128c5c96fa))
* **backend:** implement onPermissionRequest handler for Copilot SDK v0.1.28 ([f892c65](https://github.com/BOTOOM/devmentorai/commit/f892c659a6382e3a57a6173eb078dfa485b4db31))
* **docker:** add Docker Compose setup with Copilot CLI integration and persistence ([4e9b245](https://github.com/BOTOOM/devmentorai/commit/4e9b245077da9ca107f3003836bb7f842cc40de4))
* **extension:** add dynamic backend URL configuration from storage ([1f22e19](https://github.com/BOTOOM/devmentorai/commit/1f22e19a91129bba361526ef590e57ed006330e8))
* **extension:** add model search, pricing tiers, and account status display ([4664751](https://github.com/BOTOOM/devmentorai/commit/4664751b3ef14bf55c8903ae874917a9218b6778))
* **extension:** disable model picker after chat starts and add session recovery retry logic ([c5e7b73](https://github.com/BOTOOM/devmentorai/commit/c5e7b73ffe0eeaedabd7741e85bd02c86b6d37e6))
* **extension:** insert pending text at cursor position instead of replacing draft ([18cc61b](https://github.com/BOTOOM/devmentorai/commit/18cc61b5710417fc49fb3a4aa9c49859d9fe8576))
* **extension:** replace auth status badge with user avatar icon and tooltip ([613a357](https://github.com/BOTOOM/devmentorai/commit/613a357115dc18a9beca6622ad513893fe47a3f5))
* **shared:** enhance agent prompts with fetch_url tool awareness ([90b13db](https://github.com/BOTOOM/devmentorai/commit/90b13dbb50ca7984c2f09b8ef775290dc39bc7fd))
* **website:** add Chat Workflow and Copilot CLI setup documentation pages ([6917268](https://github.com/BOTOOM/devmentorai/commit/6917268103701871abb662e0a2b3e63447af2c4f))
* **website:** add dynamic OG images and favicon with gradient branding ([ade1cac](https://github.com/BOTOOM/devmentorai/commit/ade1cac575fab1889b1b4a99504dcd7392d1ee18))
* **website:** add FAQ and support pages with YouTube demo embed and responsive improvements ([6f53b6a](https://github.com/BOTOOM/devmentorai/commit/6f53b6a2d9283a1c9101404a6afa494f04e2524c))
* **website:** add static OG image and dynamic metadata with request-based URL resolution ([8fcb7a0](https://github.com/BOTOOM/devmentorai/commit/8fcb7a03c8aefe88a0aeace58712ba64a4d34a6c))
* **website:** prioritize official store installations and improve Vercel deployment logic ([b9b4775](https://github.com/BOTOOM/devmentorai/commit/b9b4775133668efc941304243b2eb932b5f90ea0))
* **website:** update OG image copy to mention Copilot SDK and fix FAQ formatting ([53aefff](https://github.com/BOTOOM/devmentorai/commit/53aefffbde1ade3b7a8fe210c49eeb8be32e79ba))

### Performance

* **backend:** optimize full image processing and compression quality ([c5efb15](https://github.com/BOTOOM/devmentorai/commit/c5efb15cb263b6639890bbafba8e0a8a194101af))

### Refactoring

* **extension:** add browser compatibility layer for Chrome/Firefox API differences ([c1c60ed](https://github.com/BOTOOM/devmentorai/commit/c1c60ed4cd287719de91ecebf71876c0864fdb6e))
* **extension:** add programmatic side panel opening with fallback for Firefox ([322113a](https://github.com/BOTOOM/devmentorai/commit/322113a9cdc7e5588cb713257d9fce1c304f4100))
* **tests:** improve E2E test isolation and add accessibility attributes ([5acaef0](https://github.com/BOTOOM/devmentorai/commit/5acaef0027a18e3f67942065e8a47447e01e785a))
* **website:** simplify Vercel ignoreCommand logic with cleaner conditional grouping ([bacb4bc](https://github.com/BOTOOM/devmentorai/commit/bacb4bc85524a8adc978f8c5400542967ac37c5d))
* **website:** simplify Vercel ignoreCommand logic with cleaner conditional syntax ([85b2011](https://github.com/BOTOOM/devmentorai/commit/85b2011e95133df6780c22993c2e7082bd8240d5))

### Maintenance

* **backend:** sync lockfile, built shared contracts, and fix test ([e2478ee](https://github.com/BOTOOM/devmentorai/commit/e2478eeb5f25e6973cc4c40ab783926ebc1922fe))
* **backend:** update dependencies and server initialization ([5a78257](https://github.com/BOTOOM/devmentorai/commit/5a7825734a4ac63d60921cfa3003109a8c759a41))
* **release:** extension v1.1.5 [skip ci] ([ebed54a](https://github.com/BOTOOM/devmentorai/commit/ebed54ad5a1ac0eb8e45d422efdccfc8d6a34e37))
* **release:** extension v1.2.0 [skip ci] ([fdbf83e](https://github.com/BOTOOM/devmentorai/commit/fdbf83e3e46a037b94db364f208f7f71f6097783))
* **release:** extension v1.3.0 [skip ci] ([085ed9c](https://github.com/BOTOOM/devmentorai/commit/085ed9c2cecf0adcca45414924b7daa65ecc61b3))
* **release:** extension v1.4.0 [skip ci] ([f9f1f6f](https://github.com/BOTOOM/devmentorai/commit/f9f1f6f8f99762edfebee8de631e251734e19ac8))

## [1.2.3](https://github.com/BOTOOM/devmentorai/compare/backend-v1.2.2...backend-v1.2.3) (2026-02-19)

### Bug Fixes

* **extension:** add Firefox compatibility with browser-specific settings and optional sidePanel permission ([78f680e](https://github.com/BOTOOM/devmentorai/commit/78f680e5e1b8d2b1da661e62711585ce7784bfd0))
* **extension:** add Firefox compatibility with optional chaining for Chrome-specific APIs ([3f4f70c](https://github.com/BOTOOM/devmentorai/commit/3f4f70c4c94ea554a4753bf80ace45d0b017d2e9))
* **extension:** reload sessions when backend reconnects after disconnection ([89307d6](https://github.com/BOTOOM/devmentorai/commit/89307d6cebf1259b01247f5620082336b1edb5d4))
* **extension:** remove Chrome-specific APIs for Firefox compatibility ([442a5cf](https://github.com/BOTOOM/devmentorai/commit/442a5cf3725331e635378ed7e797a6f6916eb3f4))
* **extension:** update backend update command and use dynamic extension version ([464888a](https://github.com/BOTOOM/devmentorai/commit/464888a105ec625268721226084850fb47970d07))

### Refactoring

* **backend:** add account routes, improve model management, and enhance CLI diagnostics ([18d5845](https://github.com/BOTOOM/devmentorai/commit/18d584516bdb2923d3e64eeda17aac66cb050b6d))
* **backend:** improve error handling, cleanup, and code quality ([005c534](https://github.com/BOTOOM/devmentorai/commit/005c5348bd25a9d6a52f88c6bf17f34fc7771086))
* **extension:** improve accessibility and code quality in UI components ([be6af45](https://github.com/BOTOOM/devmentorai/commit/be6af45710f678aa82eb86a07aaf5498a8c81fbb))
* **shared:** add account endpoints and enhance model/session types ([7b51edb](https://github.com/BOTOOM/devmentorai/commit/7b51edb9e6b748a621d5a2295316d0c53752d0b9))

### Documentation

* **extension:** add Firefox source build instructions for reviewers ([1d479fc](https://github.com/BOTOOM/devmentorai/commit/1d479fc05b95ee2b5c197ea70420da6008b619fd))

### Maintenance

* **extension:** revert version from 1.1.4 to 1.1.3 ([d321926](https://github.com/BOTOOM/devmentorai/commit/d32192662d84099150fd9c88a8b087ccdb837509))
* **release:** extension v1.1.2 [skip ci] ([c4e15e7](https://github.com/BOTOOM/devmentorai/commit/c4e15e7751342ab549a9b7eef57a0ab50beb0a5d))
* **release:** extension v1.1.3 [skip ci] ([8e114e3](https://github.com/BOTOOM/devmentorai/commit/8e114e36c78ab2db41c0567372b0ed573eafd0b4))
* **release:** extension v1.1.4 [skip ci] ([a2154b8](https://github.com/BOTOOM/devmentorai/commit/a2154b89bf4c3e00aab7e653e0a9375e4a2b65de))
* **website:** add commit existence validation to Vercel ignore command ([1b1d09b](https://github.com/BOTOOM/devmentorai/commit/1b1d09b6fe06d713732cc321fba40b2168f445b2))

## [1.2.2](https://github.com/BOTOOM/devmentorai/compare/backend-v1.2.1...backend-v1.2.2) (2026-02-11)

### Bug Fixes

* **backend:** improve update instructions with npx command and explicit latest tag ([60ab512](https://github.com/BOTOOM/devmentorai/commit/60ab51260d8426c0d45b00ffa27d75799f197140))

## [1.2.1](https://github.com/BOTOOM/devmentorai/compare/backend-v1.2.0...backend-v1.2.1) (2026-02-11)

### Bug Fixes

* **backend:** centralize version management with dedicated version.ts file ([417716b](https://github.com/BOTOOM/devmentorai/commit/417716b72728906ff4ec0803fd134f254d150e44))
* **extension:** centralize version management with auto-sync during release ([96cac69](https://github.com/BOTOOM/devmentorai/commit/96cac6957f2aadf69c19a5b8f8ff8905f0195224))

### Maintenance

* automate version synchronization in backend and extension release workflows ([6ad7420](https://github.com/BOTOOM/devmentorai/commit/6ad7420586474774ddd16655182ddb20d1eec6e8))
* **extension:** disable GitHub issue comments in release configuration ([63f7401](https://github.com/BOTOOM/devmentorai/commit/63f74015446025ae91581ccd509bfbc82487624b))
* **release:** extension v1.1.0 [skip ci] ([126d32c](https://github.com/BOTOOM/devmentorai/commit/126d32c330b9177b75351287ecdc25a9d6858226))
* **release:** extension v1.1.1 [skip ci] ([3a3f4ea](https://github.com/BOTOOM/devmentorai/commit/3a3f4eabddc3bc442a9b79640c50acb0e6894267))
* **website:** add initial deployment check to Vercel ignore command ([5cbd220](https://github.com/BOTOOM/devmentorai/commit/5cbd220f18b6641d4f00950e7afeced3926d3882))
* **website:** remove redundant rootDirectory from Vercel config ([bfc4040](https://github.com/BOTOOM/devmentorai/commit/bfc4040fc18343c905576e777de080f622359b11))
* **website:** update domain from devmentorai.dev to devmentorai.edwardiaz.dev ([66232a3](https://github.com/BOTOOM/devmentorai/commit/66232a34db3ad0d03c568845b3d7fa102ee1a21a))

## [1.2.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.1.0...backend-v1.2.0) (2026-02-10)

### Features

* add ErrorBoundary component and GitHub issue reporting links ([42b636e](https://github.com/BOTOOM/devmentorai/commit/42b636e1f2f149708af383c2634aaf681cbe4b9e))
* add website app with Next.js landing page and documentation ([359b9d3](https://github.com/BOTOOM/devmentorai/commit/359b9d39eaef9850881f4ba25407acfb2454537f))

### Documentation

* **backend:** add support section to README ([5ee11cc](https://github.com/BOTOOM/devmentorai/commit/5ee11cc66ae2d7e6b22f095fc50b8f4f140f3681))

### Maintenance

* **backend:** bump version to 1.1.0 ([af58fc6](https://github.com/BOTOOM/devmentorai/commit/af58fc6de1e475c9e7d8b66a1daa1c84463c44c2))
* **release:** extension v1.0.0 [skip ci] ([eb04f08](https://github.com/BOTOOM/devmentorai/commit/eb04f08d59e1797f21ddd1676949381357075e37))
* remove temporary issues tracking file ([1a36678](https://github.com/BOTOOM/devmentorai/commit/1a366782191a4370586b4dd011f54ceae452e3e6))
* update dependencies and add website app with Next.js 16 ([5985c02](https://github.com/BOTOOM/devmentorai/commit/5985c02ad4d3d023992b8283afbb7372ca308f59))
* **website:** add Vercel deployment configuration ([41d74d7](https://github.com/BOTOOM/devmentorai/commit/41d74d77fcf623494c9783304fb186af5d7db6d5))

## [1.1.0](https://github.com/BOTOOM/devmentorai/compare/backend-v1.0.0...backend-v1.1.0) (2026-02-10)

### Features

* add build and typecheck steps for shared package in backend and extension workflows ([5151fe2](https://github.com/BOTOOM/devmentorai/commit/5151fe2597670b197e5b08b06ebaf393709fb08d))
* add GitHub Actions workflow for extension release with testing and semantic release ([8ae85a4](https://github.com/BOTOOM/devmentorai/commit/8ae85a49f0626df9fd83085938482622492ccc63))
* add image handling and selection context types ([a6b1920](https://github.com/BOTOOM/devmentorai/commit/a6b19209bb42ad81de30a69f484242a5aa313003))
* implement update check functionality in backend CLI and health routes; add updates API endpoint ([ed18a9b](https://github.com/BOTOOM/devmentorai/commit/ed18a9b70bd40d847d31c3d8751fa6b830b63bd6))
* implement update checker functionality; add update notifications and version management ([9e1d406](https://github.com/BOTOOM/devmentorai/commit/9e1d406894ef0d5bf2ccce2e47639fab46811dbb))

### Refactoring

* Refactor and clean up code across multiple files ([035f256](https://github.com/BOTOOM/devmentorai/commit/035f2565d02a30674abb17d3d1b9742a2979b413))

## 1.0.0 (2026-02-10)

### Features

* add ActivityView component for displaying Copilot activity states and tool executions ([99a6f2d](https://github.com/BOTOOM/devmentorai/commit/99a6f2d6ac40d4a4e1ba1e14d788074b41d12670))
* Add context-aware types and utilities for DevMentorAI ([e099d55](https://github.com/BOTOOM/devmentorai/commit/e099d5565c9927b7660c4a04c2aab4a1f6aa70cc))
* Add logging and dynamic translation language support in SidePanel for pending actions ([ce4a55c](https://github.com/BOTOOM/devmentorai/commit/ce4a55cd7709e43be48609a143d8f63228fada2c))
* add models API routes and localization for extension ([e8bd159](https://github.com/BOTOOM/devmentorai/commit/e8bd159179ed234ff6f493f31dc0a082081bdbdc))
* add Playwright E2E testing setup for extension ([a448331](https://github.com/BOTOOM/devmentorai/commit/a4483317c71bf20a3564fa237d561530d5a001bf))
* Enhance chat and server functionality with improved event handling and logging ([26f9b19](https://github.com/BOTOOM/devmentorai/commit/26f9b19ad24320ebb415e6f8490e40b78b96b7df))
* enhance image handling and screenshot functionality in ChatView and SidePanel ([163668c](https://github.com/BOTOOM/devmentorai/commit/163668cff4710c3d061f6fb550d886f8e0824126))
* Enhance MessageBubble with copy and replace functionality ([f25d74a](https://github.com/BOTOOM/devmentorai/commit/f25d74aaf1c0490cb1fdb933cad69df9c60618e3))
* **extension:** add text replacement in editable fields and smart translation ([fd1033e](https://github.com/BOTOOM/devmentorai/commit/fd1033ee66ec70575d40f54bd2048ddef396003f))
* fix image URL generation and add full image serving support for lightbox ([f8f5001](https://github.com/BOTOOM/devmentorai/commit/f8f50015c2d7f8b0234977a0b4598f0b6876053d))
* implement automatic session recovery with fallback to session recreation ([0e7ec96](https://github.com/BOTOOM/devmentorai/commit/0e7ec962109b5e00ecaae3df55a53a0d9b0186f5))
* implement full image storage and Copilot SDK attachment support for image handling ([26372ce](https://github.com/BOTOOM/devmentorai/commit/26372cebeaf1f05ce4a126fc98a8bbc506bc1fd7))
* implement image handling system for chat messages ([b1a44bc](https://github.com/BOTOOM/devmentorai/commit/b1a44bcc5d92e0be8fc98d218195056e5489d975))
* implement proper session cleanup with file deletion and improve path handling ([397ccaa](https://github.com/BOTOOM/devmentorai/commit/397ccaa5f970053225a015ebd936b1be9a49d39d))
* Refactor content script and add floating bubble and selection toolbar ([8b98e92](https://github.com/BOTOOM/devmentorai/commit/8b98e9259a30c8046d0b981e89b39e308e5085b5))

### Bug Fixes

* add workflow_dispatch input to skip tests for emergency releases ([ce08dc2](https://github.com/BOTOOM/devmentorai/commit/ce08dc29e9c8a59a30f52a18da3063852b0df2f5))
* remove pnpm version specification in backend release workflow ([89b4bbe](https://github.com/BOTOOM/devmentorai/commit/89b4bbef77de1b3f86f34157c85cb87e596cc843))
* Send empty body in deleteSession request to satisfy Content-Type header ([02bee38](https://github.com/BOTOOM/devmentorai/commit/02bee38028ddad07df081ae758dcd21952a07d19))
* **toolbar:** fix tone submenu not staying open ([a23f1c5](https://github.com/BOTOOM/devmentorai/commit/a23f1c54977a8791fd894fe6f6c9e4a2afe749b5))
* **toolbar:** keep tone submenu open and position dynamically ([65fbdf1](https://github.com/BOTOOM/devmentorai/commit/65fbdf1459f8194fb5724bcb8f0ccfcebbb2fa6a))
* update backend server command in Playwright config ([be53a24](https://github.com/BOTOOM/devmentorai/commit/be53a246a171b05031ffb2e1ba0b8242c4f0cbd6))
* update branch name from main to master in workflow and release config ([099efb4](https://github.com/BOTOOM/devmentorai/commit/099efb430449685fc9fca153f9f495a5e98e4327))
* update import paths from .ts to .js for consistency across the project ([80d0a3c](https://github.com/BOTOOM/devmentorai/commit/80d0a3cf72013e0d309d2aa157ca96fef3cbd241))
* update Node.js version from 20 to 22 in backend release workflow ([006acf7](https://github.com/BOTOOM/devmentorai/commit/006acf78444e47dd7445d5b7c54a13299a8bde1b))
* update Playwright config to support ES modules and resolve paths ([84a6aff](https://github.com/BOTOOM/devmentorai/commit/84a6aff138a0ade06f94a38789c69260b5f414ca))
* update version to 1.0.0 in package.json, cli.ts, and health.ts; re-enable backend tests in workflow ([6748660](https://github.com/BOTOOM/devmentorai/commit/6748660c33e056cc3b021b2fec5d964b2a3d471a))

### Documentation

* add community health files ([df90d2e](https://github.com/BOTOOM/devmentorai/commit/df90d2e0a68e970f18c1150f10aeeacd9ac31f47))
