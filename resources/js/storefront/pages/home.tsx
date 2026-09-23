import { themedPages } from '@/storefront/with-storefront-theme';
import MegastorePage from '@/storefront/themes/megastore/pages/home';
import ThemedPage from '@/storefront/themes/engine/pages/home';

export default themedPages(MegastorePage, ThemedPage);
