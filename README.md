# ClipForge

## English

A local-first browser editor for short-form video captions.

## Run locally

Serve the repository with `python -m http.server 8000` and open `http://localhost:8000` in a recent Chromium browser.

## Features

- Local video preview and editable timed captions
- SRT import and export
- Vertical video framing and safe-zone preview
- Real-time WebM export with burned-in captions and source audio where browser support permits

Video files stay in the browser. Export runs in real time. Automatic transcription is not implemented.

Run unit tests with `node --test tests/*.test.mjs`.

## Русский

Локальный редактор субтитров для коротких вертикальных видео. Позволяет загружать видео в браузер, редактировать таймкоды и текст, импортировать и экспортировать SRT, просматривать безопасные зоны кадра и записывать WebM с субтитрами и исходным звуком при поддержке браузером.

Запуск: `python -m http.server 8000`, затем открыть http://localhost:8000 в современном Chromium. Файлы не покидают браузер, экспорт выполняется в реальном времени. Автоматическое распознавание речи пока не реализовано.

Тесты: `node --test tests/*.test.mjs`.
