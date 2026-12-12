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

export const getHome = () => loadHome();
export const getCategoryPage = ({ data }) => loadCategoryPage(data);
export const getProductPage = ({ data }) => loadProductPage(data);
export const getBlogList = () => loadBlogList();
export const getBlogPost = ({ data }) => loadBlogPost(data);
export const getSearchResults = ({ data }) => loadSearchResults(data);
export const getWishlistProducts = ({ data }) => loadWishlistProducts(data);
export const getStaticPage = () => chrome();
