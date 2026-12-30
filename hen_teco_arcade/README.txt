# ヘンテコミニゲーム集：3Dゲームセンター試作

このフォルダを、既存サイトのリポジトリ直下に `arcade` フォルダとして置いてください。

構成:
- arcade/index.html
- arcade/arcade.css
- arcade/arcade.js
- arcade/images/blue-character.webp
- arcade/images/yellow-character.webp
- arcade/images/meat-reference.webp

ローカルで確認する場合は、ES Modulesを使うため簡易HTTPサーバー経由で開いてください。
例: `python -m http.server 8000` をリポジトリ直下で実行し、
`http://localhost:8000/arcade/` を開きます。

Three.jsはjsDelivr CDNから読み込みます。初回表示にはインターネット接続が必要です。
これは内装・視点操作の初期試作です。コイン、ゲームプレイ、ポスターをめくって戻る動作は次の段階で実装します。
