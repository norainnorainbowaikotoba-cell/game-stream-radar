# YouTube APIキー取得ガイド

1. Google Cloud Console (https://console.cloud.google.com/) に自分のGoogleアカウントでログイン。
2. 新規プロジェクトを作成する。
3. APIライブラリで YouTube Data API v3 を検索し、有効化する。
4. APIsとサービス → 認証情報 → 認証情報を作成 → APIキー。
5. API制限をYouTube Data API v3に限定する。アプリケーション制限は利用形態に応じて設定する（ブラウザのHTTPリファラー、サーバーの固定IP等）。制限が実行環境と適合することを確認。
6. 自分専用のアプリの設定欄に入力して保存し、接続テストを行う。キーをDiscordやAIへの公開メッセージに貼らない。
7. ゲーム辞書に任意のタイトルを登録し、検索を開始。
APIキーの入力欄はマスク表示。保存時に有効性を確認し、低コストなAPI呼び出しで接続確認する。設定済み／未設定、有効性確認結果、キーの変更・削除を用意する。
公式資料：
- https://developers.google.com/youtube/v3/getting-started
- https://developers.google.com/youtube/data/determine_quota_cost
- https://developers.google.com/youtube/terms/developer-policies
公開時には最新のAPI仕様、利用規約、表示・保存条件を確認する。

