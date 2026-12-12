import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  chrome,
  loadBlogList,
  loadBlogPost,
  loadCategoryPage,
  loadHome,
  loadProductPage,
  loadSearchResults,
  loadWishlistProducts,
} from "./api-handlers";

export const getHome = createServerFn({ method: "GET" }).handler(() => loadHome());

export const getCategoryPage = createServerFn({ method: "GET" })
  .validator(
    z.object({
      slug: z.string().max(140),
      sub: z.string().max(140).optional(),
      brand: z.string().max(90).optional(),
      program: z.string().max(60).optional(),
      min: z.number().optional(),
      max: z.number().optional(),
      rating: z.number().optional(),
      sort: z.string().max(20).optional(),
    })
  )
  .handler(({ data }) => loadCategoryPage(data));

export const getProductPage = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(140) }))
  .handler(({ data }) => loadProductPage(data));

export const getBlogList = createServerFn({ method: "GET" }).handler(() => loadBlogList());

export const getBlogPost = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(140) }))
  .handler(({ data }) => loadBlogPost(data));

export const getSearchResults = createServerFn({ method: "GET" })
  .validator(z.object({ q: z.string().max(120) }))
  .handler(({ data }) => loadSearchResults(data));

export const getWishlistProducts = createServerFn({ method: "POST" })
  .validator(z.object({ slugs: z.array(z.string().max(140)).max(60) }))
  .handler(({ data }) => loadWishlistProducts(data));

export const getStaticPage = createServerFn({ method: "GET" }).handler(() => chrome());
