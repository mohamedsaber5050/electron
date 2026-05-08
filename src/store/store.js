import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice.js"
import productReducer from "./slices/productSlice.js"
import brandReducer from "./slices/brandSlice.js"
import categoryReducer from "./slices/categorySlice.js"
import favoriteReducer from "./slices/favoriteSlice.js"
import cartReducer from "./slices/cartSlice.js"
import dashboardReducer from "./slices/dashboardSlice.js"
import orderReducer from "./slices/orderSlice.js"
import bannerReducer from "./slices/bannerSlice.js"
import couponReducer from "./slices/couponSlice.js"
import phoneReducer from "./slices/phoneSlice.js"
import addressReducer from "./slices/addressSlice.js"
import deliveryMethodReducer from "./slices/deliveryMethodsSlice.js"
import fixedPageReducer from "./slices/fixedPageSlice.js"
import footerReducer from "./slices/footerSlice.js"
import helpServicesReducer from "./slices/helpServicesSlice.js"

const store = configureStore({
    reducer: {
        auth: authReducer,
        product: productReducer,
        brand: brandReducer,
        category: categoryReducer,
        favorite: favoriteReducer,
        cart: cartReducer,
        order: orderReducer,
        dashboard: dashboardReducer,
        banner: bannerReducer,
        coupon: couponReducer,
        phone: phoneReducer,
        address: addressReducer,
        deliveryMethod: deliveryMethodReducer,
        fixedPage: fixedPageReducer,
        footer: footerReducer,
        helpService: helpServicesReducer,
    },
});

export default store;