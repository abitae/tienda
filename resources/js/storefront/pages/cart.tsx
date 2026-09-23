import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/cart';
import ThemedPage from '@/storefront/themes/engine/pages/cart';

export default themedPages(MegastorePage, ThemedPage);
