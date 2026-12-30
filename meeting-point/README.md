# Where should we meet?

[Open the comparison](https://poyeshsoftware.github.io/board-study-lab/meeting-point/). Download index.html to run the interactive part without a connection. Save the two CSV files next to it to keep the downloads available. No account is needed.

## A ten-minute activity

1. Give each pair the rows for all eight destinations but only the columns Blackrock, Cabinteely and Dalkey. Hide the ranking. A learner with a calculator can use the numbers directly.
2. In a new column calculate the largest distance in each row. In another calculate their sum. In a spreadsheet using the original matrix, the first two formulas are =MAX(B2:D2) and =SUM(B2:D2). Fill through row nine.
3. Put the smaller maximum first. Discuss which participant benefits when you sort the sums instead. Open the corresponding summaries in the tool to find the difference.
4. To model different group sizes, multiply the three entries by 8, 2 and 3 first, then add. Should the number of people change the longest individual trip? What information is missing for a real travel decision?

With these weights Blackrock gives the smallest total at about 25.90 person-km. DLR LEXICON still minimises the single longest trip. The most affected origin when switching the unweighted example from DLR LEXICON to Cabinteely is Blackrock, with 1.84 km more to travel.

## Reproducible calculation

The original [council file](https://data.smartdublin.ie/dataset/a6d9b80d-563d-4bc7-b2db-dae2c57ba361/resource/004af97a-71c3-4d54-9cb1-71b8fa91cf03/download/librarylocationsdlr.csv) contains eight rows. Preserve row order, keep Name, lat, long and rename the last two columns Latitude and Longitude. Do not substitute Irish Transverse Mercator metres. The following Python snippet takes two pairs of latitude and longitude in degrees.

    from math import radians, sin, cos, asin, sqrt
    def km(a,b):
        p,l = map(radians,a)
        q,m = map(radians,b)
        h = sin((p-q)/2)**2 + cos(p)*cos(q)*sin((l-m)/2)**2
        return round(12742*asin(sqrt(h)),5)

Compute all 64 entries. Diagonal elements are zero. The two triangles match. Rank using the matrix values multiplied by 100,000 and rounded to integers. With origins Blackrock, Cabinteely and Dalkey, DLR LEXICON has maximum 3.86110 and sum 9.39850. Cabinteely gives maximum 4.87104 and sum 8.43789. Display rounds to two decimals. Identical primary scores are resolved by the other score, then file order. Tiny differences are not evidence of a meaningful saving.

This model permits a meeting at any of the eight historic points, including a starting point. Locations may have moved. A council map point represents neither a home nor the entrance to a building. The model omits road crossings, routes, time, cost, physical access and availability.

## Attribution and scope

[Libraries DLR](https://data.gov.ie/en_GB/dataset/libraries-dlr), Dún Laoghaire–Rathdown County Council, DLR GIS Officer. CSV resource dated 24 September 2021. Retrieved 30 December 2026. Fields removed, coordinates parsed and a new distance matrix computed. Source and adapted data available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code and original exercises by Poyesh Software under MIT. This is independent teaching material. The council has not approved any meeting or event.
