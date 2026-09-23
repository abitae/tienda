import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/checkout';
import ThemedPage from '@/storefront/themes/engine/pages/checkout';

export default themedPages(MegastorePage, ThemedPage);
