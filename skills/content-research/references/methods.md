# Research methods

Start with a browser search and the public video page. Record query, source URL, capture date, format, duration, title, cover and any public counts used. Use the [YouTube Data API documentation](https://developers.google.com/youtube/v3/docs) for bulk metadata when authorized and verify current quotas. Use an authorized local credential through the environment.

| Source | Useful evidence | Limit |
| --- | --- | --- |
| Metadata | Package, date, length, public view counts | Popularity can reflect channel size, distribution and time. |
| Captions | Words, order, approximate timestamps | Timing of the transcript leaves delivery, pictures and sound unobserved. |
| Public replay heatmap | What viewers replayed | A replay peak is different from a retention graph. |
| Frames and contact sheets | Shot size, text, color, visual state | Motion and audio require playback. |
| Full video or a video-capable model | Observations of action, timing and sound | Spot-check claimed events against source timestamps. |
| Creator analytics, if supplied | Retention, intro drop, CTR, impressions and traffic source | Compare strong and weak videos of similar age and format. |

An optional view multiple is public views divided by the median of roughly 30 comparable uploads from the same channel. A result around 5× may be worth a look. Document the sample and age differences. Mark the measure unavailable when evidence is sparse. Save short excerpts only under applicable terms. Keep any authorized raw research files local and quote sparingly in teardowns.

For media you have permission to analyze locally, sample a frame every two seconds with `ffmpeg -i input.mp4 -vf "fps=1/2,scale=480:-1" frames/%04d.jpg` after creating the output directory. For tentative cuts use the `select='gt(scene,0.3)',showinfo` filters and spot-check the result before quoting cuts per minute. User-supplied timestamps or screenshots can stand in for extractable frames.
