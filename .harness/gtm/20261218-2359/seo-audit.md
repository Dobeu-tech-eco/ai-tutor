# Indexing and navigation

| Surface | Finding and disposition |
| --- | --- |
| / | The canonical is now scoped to the landing. The description names owners, duration and a task. Keep the price out of social metadata. |
| /#book and /book | One booking form on the landing. The alias returns 307 and keeps the query before the fragment. The studio can link straight to the form. |
| /request-received | Preserve noindex and nofollow. Remove the inherited home canonical. A plain link to /terms avoids prefetching the cross-origin destination. |
| /privacy and /terms | 301 to the studio privacy policy and session terms respectively. Maintain a single source of legal copy. |
| Missing routes and error boundary | Return 404 for missing paths. Give visitors a home or booking link. Unexpected failures have retry and support actions. |
| /robots.txt and /sitemap.xml | The API is excluded from crawling. Only the home URL appears in the sitemap. Confirm the modification date on publication. |

Keep authenticated studio pages out of acquisition reporting. The local [lab results](qa.md) cover the landing and receipt. Verify rendered social cards and indexing after deployment.
