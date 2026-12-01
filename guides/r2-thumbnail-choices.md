[← Video delivery](video-delivery.md) · [Home](../README.md)

# Thumbnail choices for R2 videos

New R2 transcodes save five small JPEG previews at points across the video. The previews keep the video's aspect ratio and use a brighter frame when one is available nearby. Studio shows the generated choices on the edit page and after an upload finishes processing. The API returns the frame list for Bunny and R2, and private images use short-lived file links. A creator's selection uses a stable reference. [AlUmmahNow#2173](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2173)

After the release containing this change, open **Videos admin → Videos → Generate thumbnail choices for all R2 videos** and confirm. The job queues ready R2 videos that are missing choices and keeps their existing thumbnails. To run it for one video, open its detail page and select **Generate thumbnail choices**. A failed job appears on the Errors page and the video detail page offers **Retry thumbnail choices**.
