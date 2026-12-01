// Platform modules logged when "Log platform APIs" is on.
// The commerce/* modules only resolve in orgs with B2B or D2C Commerce on LWR.
// For a plain LWR Experience Cloud site, delete the commerce imports and entries.
import * as experienceStyling from 'experience/styling';
import * as experienceClientApi from 'experience/clientApi';
import * as cmsEditorApi from 'experience/cmsEditorApi';
import * as cmsDeliveryApi from 'experience/cmsDeliveryApi';
import * as navigationMenuApi from 'experience/navigationMenuApi';
import * as cartApi from 'commerce/cartApi';
import * as effectiveAccountApi from 'commerce/effectiveAccountApi';
import * as productApi from 'commerce/productApi';
import * as actionApi from 'commerce/actionApi';
import * as orderApi from 'commerce/orderApi';
import * as breadcrumbsApi from 'commerce/breadcrumbsApi';
import * as checkoutApi from 'commerce/checkoutApi';
import * as contextApi from 'commerce/contextApi';
import * as recommendationsApi from 'commerce/recommendationsApi';
import * as wishlistApi from 'commerce/wishlistApi';
import * as promotionApi from 'commerce/promotionApi';
import * as myAccountApi from 'commerce/myAccountApi';
import * as activitiesApi from 'commerce/activitiesApi';

export const platformApis = {
    experienceStyling,
    experienceClientApi,
    cmsEditorApi,
    cmsDeliveryApi,
    navigationMenuApi,
    cartApi,
    effectiveAccountApi,
    productApi,
    actionApi,
    orderApi,
    breadcrumbsApi,
    checkoutApi,
    contextApi,
    recommendationsApi,
    wishlistApi,
    promotionApi,
    myAccountApi,
    activitiesApi
};
