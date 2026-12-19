---
layout: page
title: About
permalink: /about/
---
{% if site.data.diary.aboutBody and site.data.diary.aboutBody != "" %}{{ site.data.diary.aboutBody | markdownify }}{% else %}

I'm Prakash Ravichandran. I studied electrical and electronics engineering and work with electrical systems, instrumentation and automation.

This journal is the other side of my [portfolio](https://prakashr.vercel.app/). I like Tamil music, films, photography, gardening and the small things that remind me of home.

These pages began as notes about my life in 2023. I have revisited the writing to make it simpler, while keeping the dates and details I recorded at the time.

Some memories are here. Others belong only to the people who lived them.

{% endif %}
