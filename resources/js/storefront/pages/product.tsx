import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/product';
import ThemedPage from '@/storefront/themes/engine/pages/product';

export default themedPages(MegastorePage, ThemedPage);
