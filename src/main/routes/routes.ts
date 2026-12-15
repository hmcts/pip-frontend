import { Application } from 'express';
import fileErrorHandlerMiddleware from '../middlewares/fileErrorHandler.middleware';
import {
    isPermittedAnyRole,
    isPermittedAdmin,
    isPermittedMedia,
    isPermittedMediaAccount,
    isPermittedManualUpload,
    isPermittedSystemAdmin,
    forgotPasswordRedirect,
    mediaVerificationHandling,
    processMediaAccountSignIn,
    processCftIdamSignIn,
    checkPasswordReset,
    mapAzureLanguage,
    keepSessionLanguage,
    regenerateSession,
    processCrimeIdamSignIn,
    processSsoSignIn,
} from '../authentication/authenticationHandler';
import { SessionManagementService } from '../service/SessionManagementService';
import { CFT_IDAM_URL, HMCTS_ACCESS_URL, urlPath } from '../helpers/envUrls';
import { getInfo } from '../helpers/infoProvider';
import passport from 'passport';
import healthcheck from '@hmcts/nodejs-healthcheck';
import multer from 'multer';

const sessionManagement = new SessionManagementService();

export default function (app: Application): void {
    const storage = multer.diskStorage({
        destination: 'manualUpload/tmp/',
        filename: function (_req, file, callback) {
            callback(null, file.originalname);
        },
        limits: {
            fileSize: 2000000,
        },
    });
    const fileUploadOptions = { storage: storage, limits: { fileSize: 2000000 } };

    const fileSizeLimitErrorHandler = (err, req, res, next): any => {
        fileErrorHandlerMiddleware(err, req, res, next);
    };

    function extraLanguageArg(req): string {
        return mapAzureLanguage(req['lng']);
    }

    function globalAuthGiver(req, res, next): void {
        if (sessionManagement.handleSessionExpiry(req, res)) {
            return;
        }

        next();
    }

    function reRenderView(req, res): void {
        return req.url
            ? res.render(urlPath(req.url), req.i18n.getDataByLanguage(req.lng)[urlPath(req.url)])
            : res.redirect('/not-found');
    }

    // Public paths
    app.get('/{*splat}', globalAuthGiver);
    app.post('/{*splat}', globalAuthGiver);
    app.get('/', app.locals.container.cradle.homeController.get);
    app.get('/accessibility-statement', app.locals.container.cradle.accessibilityStatementController.get);
    app.get('/account-request-submitted', app.locals.container.cradle.mediaAccountRequestSubmittedController.get);
    app.get('/alphabetical-search', (req, res) =>
        app.locals.container.cradle.alphabeticalSearchController.get(req, res, 'alphabetical-search')
    );
    app.post('/alphabetical-search', (req, res) =>
        app.locals.container.cradle.alphabeticalSearchController.post(req, res, 'alphabetical-search')
    );
    app.get('/cookie-policy', app.locals.container.cradle.cookiePolicyPageController.get);
    app.get('/create-media-account', app.locals.container.cradle.createMediaAccountController.get);
    app.post(
        '/create-media-account',
        multer({ storage: storage, limits: { fileSize: 2000000 } }).single('file-upload'),
        fileSizeLimitErrorHandler,
        app.locals.container.cradle.createMediaAccountController.post
    );
    app.get(
        '/password-change-confirmation',
        checkPasswordReset,
        app.locals.container.cradle.passwordChangeController.post
    );
    app.get('/cancelled-password-reset', app.locals.container.cradle.cancelledPasswordResetController.get);
    app.get('/media-verification', regenerateSession, keepSessionLanguage, (req, res, next) =>
        passport.authenticate('media-verification', {
            failureRedirect: '/',
            locale: extraLanguageArg(req),
        })(req, res, next)
    );
    app.get('/login', regenerateSession, keepSessionLanguage, (req, res, next) =>
        passport.authenticate('login', { failureRedirect: '/', locale: extraLanguageArg(req) })(req, res, next)
    );
    app.get('/logout', (_req, res) => sessionManagement.logOut(_req, res, false));
    app.get(
        '/login/return',
        forgotPasswordRedirect,
        (req, res, next) =>
            passport.authenticate('login', {
                failureRedirect: '/view-option',
                locale: extraLanguageArg(req),
            })(req, res, next),
        keepSessionLanguage,
        processMediaAccountSignIn
    );
    app.get(
        '/media-verification/return',
        forgotPasswordRedirect,
        (req, res, next) =>
            passport.authenticate('media-verification', {
                failureRedirect: '/view-option',
                locale: extraLanguageArg(req),
            })(req, res, next),
        keepSessionLanguage,
        mediaVerificationHandling
    );
    app.get('/session-expiring', isPermittedAnyRole, app.locals.container.cradle.sessionExpiringController.get);
    app.get('/session-expired', app.locals.container.cradle.sessionExpiredController.get);
    app.get('/session-expired-logout', (_req, res) => sessionManagement.logOut(_req, res, true));
    app.get('/session-logged-out', app.locals.container.cradle.sessionLoggedOutController.get);
    app.get('/not-found', app.locals.container.cradle.notFoundPageController.get);

    app.get('/search', app.locals.container.cradle.searchController.get);
    app.post('/search', app.locals.container.cradle.searchController.post);
    app.get('/sign-in', app.locals.container.cradle.signInController.get);
    app.post('/sign-in', app.locals.container.cradle.signInController.post);
    app.get('/view-option', app.locals.container.cradle.viewOptionController.get);
    app.post('/view-option', app.locals.container.cradle.viewOptionController.post);
    app.get('/summary-of-publications', app.locals.container.cradle.summaryOfPublicationsController.get);
    app.get('/file-publication', app.locals.container.cradle.flatFileController.get);
    app.get('/publishing-policy', app.locals.container.cradle.publishingPolicyController.get);

    // List Templates
    app.get('/sjp-public-list', app.locals.container.cradle.sjpPublicListController.get);
    app.post('/sjp-public-list', app.locals.container.cradle.sjpPublicListController.filterValues);
    app.get('/sjp-public-list-new-cases', app.locals.container.cradle.sjpPublicListController.get);
    app.post('/sjp-public-list-new-cases', app.locals.container.cradle.sjpPublicListController.filterValues);
    app.get('/sjp-press-list', app.locals.container.cradle.sjpPressListController.get);
    app.post('/sjp-press-list', app.locals.container.cradle.sjpPressListController.filterValues);
    app.get('/sjp-press-list-new-cases', app.locals.container.cradle.sjpPressListController.get);
    app.post('/sjp-press-list-new-cases', app.locals.container.cradle.sjpPressListController.filterValues);
    app.get('/civil-and-family-daily-cause-list', (req, res) =>
        app.locals.container.cradle.dailyCauseListController.get(req, res, 'civil-and-family-daily-cause-list')
    );
    app.get('/daily-cause-list', (req, res) =>
        app.locals.container.cradle.dailyCauseListController.get(req, res, 'daily-cause-list')
    );
    app.get('/family-daily-cause-list', (req, res) =>
        app.locals.container.cradle.dailyCauseListController.get(req, res, 'family-daily-cause-list')
    );
    app.get('/sscs-daily-list', app.locals.container.cradle.sscsDailyListController.get);
    app.get('/sscs-daily-list-additional-hearings', app.locals.container.cradle.sscsDailyListController.get);
    app.get('/cop-daily-cause-list', app.locals.container.cradle.copDailyCauseListController.get);
    app.get('/et-daily-list', app.locals.container.cradle.etDailyListController.get);
    app.get('/et-fortnightly-list', app.locals.container.cradle.etFortnightlyListController.get);
    app.get('/iac-daily-list', app.locals.container.cradle.iacDailyListController.get);
    app.get('/iac-daily-list-additional-cases', app.locals.container.cradle.iacDailyListController.get);
    app.get('/magistrates-public-list', app.locals.container.cradle.magistratesPublicListController.get);
    app.get('/magistrates-standard-list', app.locals.container.cradle.magistratesStandardListController.get);
    app.get('/magistrates-public-adult-court-list-daily', (req, res) =>
        app.locals.container.cradle.magistratesAdultCourtListController.get(
            req,
            res,
            'magistrates-public-adult-court-list-daily'
        )
    );
    app.get('/magistrates-public-adult-court-list-future', (req, res) =>
        app.locals.container.cradle.magistratesAdultCourtListController.get(
            req,
            res,
            'magistrates-public-adult-court-list-future'
        )
    );
    app.get('/magistrates-adult-court-list-daily', (req, res) =>
        app.locals.container.cradle.magistratesAdultCourtListController.get(
            req,
            res,
            'magistrates-adult-court-list-daily'
        )
    );
    app.get('/magistrates-adult-court-list-future', (req, res) =>
        app.locals.container.cradle.magistratesAdultCourtListController.get(
            req,
            res,
            'magistrates-adult-court-list-future'
        )
    );
    app.get('/crown-daily-list', (req, res) =>
        app.locals.container.cradle.crownPddaListController.get(req, res, 'crown-daily-pdda-list')
    );

    app.get('/crown-firm-list', (req, res) =>
        app.locals.container.cradle.crownPddaListController.get(req, res, 'crown-firm-pdda-list')
    );
    app.get('/crown-advance-list', app.locals.container.cradle.crownAdvancePddaListController.get);

    //Non-Strategic Paths
    app.get('/cst-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'cst-weekly-hearing-list')
    );
    app.get('/pht-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'pht-weekly-hearing-list')
    );
    app.get('/siac-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'siac-weekly-hearing-list')
    );
    app.get('/poac-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'poac-weekly-hearing-list')
    );
    app.get('/paac-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'paac-weekly-hearing-list')
    );
    app.get('/ftt-tax-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ftt-tax-weekly-hearing-list')
    );
    app.get('/ftt-lr-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ftt-lr-weekly-hearing-list')
    );
    app.get('/rpt-eastern-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'rpt-eastern-weekly-hearing-list')
    );
    app.get('/rpt-london-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'rpt-london-weekly-hearing-list')
    );
    app.get('/ftt-rpt-market-rents-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ftt-rpt-market-rents-weekly-hearing-list'
        )
    );
    app.get('/rpt-midlands-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'rpt-midlands-weekly-hearing-list'
        )
    );
    app.get('/rpt-northern-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'rpt-northern-weekly-hearing-list'
        )
    );
    app.get('/rpt-southern-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'rpt-southern-weekly-hearing-list'
        )
    );

    app.get('/ut-t-and-cc-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ut-t-and-cc-daily-hearing-list')
    );
    app.get('/ut-lc-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ut-lc-daily-hearing-list')
    );
    app.get('/ut-aac-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ut-aac-daily-hearing-list')
    );
    app.get('/grc-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'grc-weekly-hearing-list')
    );
    app.get('/wpafcc-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'wpafcc-weekly-hearing-list')
    );
    app.get('/ut-iac-jr-london-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-jr-london-daily-hearing-list'
        )
    );
    app.get('/ut-iac-jr-manchester-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-jr-manchester-daily-hearing-list'
        )
    );
    app.get('/ut-iac-jr-birmingham-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-jr-birmingham-daily-hearing-list'
        )
    );
    app.get('/ut-iac-jr-cardiff-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-jr-cardiff-daily-hearing-list'
        )
    );
    app.get('/ut-iac-jr-leeds-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-jr-leeds-daily-hearing-list'
        )
    );
    app.get('/ut-iac-statutory-appeals-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'ut-iac-statutory-appeals-daily-hearing-list'
        )
    );
    app.get('/ast-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'ast-daily-hearing-list')
    );
    app.get('/sscs-midlands-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-midlands-daily-hearing-list'
        )
    );
    app.get('/sscs-south-east-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-south-east-daily-hearing-list'
        )
    );
    app.get('/sscs-wales-and-south-west-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-wales-and-south-west-daily-hearing-list'
        )
    );
    app.get('/sscs-scotland-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-scotland-daily-hearing-list'
        )
    );
    app.get('/sscs-north-east-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-north-east-daily-hearing-list'
        )
    );
    app.get('/sscs-north-west-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'sscs-north-west-daily-hearing-list'
        )
    );
    app.get('/sscs-london-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'sscs-london-daily-hearing-list')
    );
    app.get('/london-administrative-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'london-administrative-court-daily-cause-list'
        )
    );
    app.get('/county-court-london-civil-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'county-court-london-civil-daily-cause-list'
        )
    );
    app.get('/civil-courts-rcj-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'civil-courts-rcj-daily-cause-list'
        )
    );
    app.get('/court-of-appeal-criminal-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'court-of-appeal-criminal-daily-cause-list'
        )
    );
    app.get('/family-division-high-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'family-division-high-court-daily-cause-list'
        )
    );
    app.get('/kings-bench-division-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'kings-bench-division-daily-cause-list'
        )
    );
    app.get('/kings-bench-masters-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'kings-bench-masters-daily-cause-list'
        )
    );
    app.get('/senior-courts-costs-office-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'senior-courts-costs-office-daily-cause-list'
        )
    );
    app.get('/mayor-and-city-civil-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'mayor-and-city-civil-daily-cause-list'
        )
    );
    app.get('/interim-applications-chd-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'interim-applications-chd-daily-cause-list'
        )
    );
    app.get('/court-of-appeal-civil-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'court-of-appeal-civil-daily-cause-list'
        )
    );

    app.get('/send-daily-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'send-daily-hearing-list')
    );
    app.get('/birmingham-administrative-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'birmingham-administrative-court-daily-cause-list'
        )
    );
    app.get('/bristol-and-cardiff-administrative-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'bristol-and-cardiff-administrative-court-daily-cause-list'
        )
    );
    app.get('/manchester-administrative-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'manchester-administrative-court-daily-cause-list'
        )
    );
    app.get('/leeds-administrative-court-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'leeds-administrative-court-daily-cause-list'
        )
    );
    app.get('/cic-weekly-hearing-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(req, res, 'cic-weekly-hearing-list')
    );
    app.get('/business-and-property-division-rolls-building-daily-cause-list', (req, res) =>
        app.locals.container.cradle.nonStrategicTribunalListsController.get(
            req,
            res,
            'business-and-property-division-rolls-building-daily-cause-list'
        )
    );

    // Restricted paths
    app.get('/account-home', isPermittedMedia, app.locals.container.cradle.accountHomeController.get);
    app.get('/bulk-unsubscribe', isPermittedMedia, app.locals.container.cradle.bulkUnsubscribeController.get);
    app.post('/bulk-unsubscribe', isPermittedMedia, app.locals.container.cradle.bulkUnsubscribeController.post);
    app.get(
        '/bulk-unsubscribe-confirmation',
        isPermittedMedia,
        app.locals.container.cradle.bulkUnsubscribeConfirmationController.get
    );
    app.post(
        '/bulk-unsubscribe-confirmation',
        isPermittedMedia,
        app.locals.container.cradle.bulkUnsubscribeConfirmationController.post
    );
    app.get(
        '/bulk-unsubscribe-confirmed',
        isPermittedMedia,
        app.locals.container.cradle.bulkUnsubscribeConfirmedController.get
    );
    app.get('/case-name-search', isPermittedMedia, app.locals.container.cradle.caseNameSearchController.get);
    app.post('/case-name-search', isPermittedMedia, app.locals.container.cradle.caseNameSearchController.post);
    app.get(
        '/case-name-search-results',
        isPermittedMedia,
        app.locals.container.cradle.caseNameSearchResultsController.get
    );
    app.post(
        '/case-name-search-results',
        isPermittedMedia,
        app.locals.container.cradle.caseNameSearchResultsController.post
    );
    app.get(
        '/case-reference-number-search',
        isPermittedMedia,
        app.locals.container.cradle.caseReferenceNumberSearchController.get
    );
    app.post(
        '/case-reference-number-search',
        isPermittedMedia,
        app.locals.container.cradle.caseReferenceNumberSearchController.post
    );
    app.get(
        '/case-reference-number-search-results',
        isPermittedMedia,
        app.locals.container.cradle.caseReferenceNumberSearchResultController.get
    );
    app.post(
        '/case-reference-number-search-results',
        isPermittedMedia,
        app.locals.container.cradle.caseReferenceNumberSearchResultController.post
    );
    app.get('/delete-subscription', isPermittedMedia, app.locals.container.cradle.deleteSubscriptionController.get);
    app.get(
        '/list-download-disclaimer',
        isPermittedMedia,
        app.locals.container.cradle.listDownloadDisclaimerController.get
    );
    app.post(
        '/list-download-disclaimer',
        isPermittedMedia,
        app.locals.container.cradle.listDownloadDisclaimerController.post
    );
    app.get('/list-download-files', isPermittedMedia, app.locals.container.cradle.listDownloadFilesController.get);
    app.get('/location-name-search', isPermittedMedia, (req, res) =>
        app.locals.container.cradle.alphabeticalSearchController.get(req, res, 'location-name-search')
    );
    app.post('/location-name-search', isPermittedMedia, (req, res) =>
        app.locals.container.cradle.alphabeticalSearchController.post(req, res, 'location-name-search')
    );
    app.post(
        '/location-subscriptions-confirmation',
        isPermittedMedia,
        app.locals.container.cradle.alphabeticalSearchController.locationSubscriptionsConfirmation
    );
    app.get('/pending-subscriptions', isPermittedMedia, app.locals.container.cradle.pendingSubscriptionsController.get);
    app.post(
        '/pending-subscriptions',
        isPermittedMedia,
        app.locals.container.cradle.pendingSubscriptionsController.post
    );
    app.get(
        '/remove-subscription',
        isPermittedMedia,
        app.locals.container.cradle.pendingSubscriptionsController.removeSubscription
    );
    app.get(
        '/subscription-confirmation-preview',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfirmationPreviewController.get
    );
    app.post(
        '/subscription-confirmation-preview',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfirmationPreviewController.post
    );
    app.get(
        '/remove-pending-subscription',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfirmationPreviewController.removePendingSubscription
    );
    app.get('/subscription-add', isPermittedMedia, app.locals.container.cradle.subscriptionAddController.get);
    app.post('/subscription-add', isPermittedMedia, app.locals.container.cradle.subscriptionAddController.post);
    app.get(
        '/subscription-management',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionManagementController.get
    );
    app.get('/subscription-add-list', isPermittedMedia, app.locals.container.cradle.subscriptionAddListController.get);
    app.post(
        '/subscription-add-list',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionAddListController.post
    );
    app.get(
        '/subscription-add-list-language',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionAddListLanguageController.get
    );
    app.post(
        '/subscription-add-list-language',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionAddListLanguageController.post
    );
    app.get('/subscription-confirmed', isPermittedMedia, reRenderView);
    app.get(
        '/subscription-configure-list',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListController.get
    );
    app.post(
        '/subscription-configure-list',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListController.post
    );
    app.get(
        '/subscription-configure-list-language',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListLanguageController.get
    );
    app.post(
        '/subscription-configure-list-language',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListLanguageController.post
    );
    app.get(
        '/subscription-configure-list-preview',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListPreviewController.get
    );
    app.post(
        '/subscription-configure-list-preview',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListPreviewController.post
    );
    app.get(
        '/remove-configure-list',
        isPermittedMedia,
        app.locals.container.cradle.subscriptionConfigureListPreviewController.removeConfigureList
    );
    app.get('/subscription-configure-list-confirmed', isPermittedMedia, reRenderView);
    app.get('/unsubscribe-confirmation', isPermittedMedia, reRenderView);
    app.post(
        '/unsubscribe-confirmation',
        isPermittedMedia,
        app.locals.container.cradle.unsubscribeConfirmationController.post
    );

    // restricted admin paths
    app.get('/admin-dashboard', isPermittedAdmin, app.locals.container.cradle.adminDashboardController.get);
    app.get('/manual-upload', isPermittedManualUpload, app.locals.container.cradle.manualUploadController.get);
    app.post(
        '/manual-upload',
        isPermittedManualUpload,
        multer(fileUploadOptions).single('manual-file-upload'),
        fileSizeLimitErrorHandler,
        app.locals.container.cradle.manualUploadController.post
    );
    app.get(
        '/manual-upload-summary',
        isPermittedManualUpload,
        app.locals.container.cradle.manualUploadSummaryController.get
    );
    app.post(
        '/manual-upload-summary',
        isPermittedManualUpload,
        app.locals.container.cradle.manualUploadSummaryController.post
    );
    app.get(
        '/manual-upload-confirmation',
        isPermittedManualUpload,
        app.locals.container.cradle.manualUploadConfirmationController.get
    );
    app.get(
        '/media-applications',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaApplicationsController.get
    );
    app.get(
        '/media-account-review',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountReviewController.get
    );
    app.get(
        '/media-account-review/image',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountReviewController.getImage
    );
    app.post(
        '/media-account-review/approve',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountReviewController.approve
    );
    app.post(
        '/media-account-review/reject',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountReviewController.reject
    );
    app.get(
        '/media-account-approval',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountApprovalController.get
    );
    app.post(
        '/media-account-approval',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountApprovalController.post
    );
    app.get(
        '/media-account-approval-confirmation',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountApprovalConfirmationController.get
    );
    app.post(
        '/media-account-rejection',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountRejectionController.post
    );
    app.get(
        '/media-account-rejection-reasons',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountRejectionReasonsController.get
    );
    app.post(
        '/media-account-rejection-reasons',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountRejectionReasonsController.post
    );
    app.get(
        '/media-account-rejection-confirmation',
        isPermittedMediaAccount,
        app.locals.container.cradle.mediaAccountRejectionConfirmationController.get
    );

    app.get(
        '/remove-list-confirmation',
        isPermittedManualUpload,
        app.locals.container.cradle.removeListConfirmationController.get
    );
    app.post(
        '/remove-list-confirmation',
        isPermittedManualUpload,
        app.locals.container.cradle.removeListConfirmationController.post
    );
    app.get('/remove-list-search', isPermittedManualUpload, (req, res) =>
        app.locals.container.cradle.removeListSearchController.get(req, res)
    );
    app.post('/remove-list-search', isPermittedManualUpload, (req, res) =>
        app.locals.container.cradle.removeListSearchController.post(req, res)
    );
    app.get(
        '/remove-list-search-results',
        isPermittedManualUpload,
        app.locals.container.cradle.removeListSearchResultsController.get
    );
    app.post(
        '/remove-list-search-results',
        isPermittedManualUpload,
        app.locals.container.cradle.removeListSearchResultsController.post
    );
    app.get(
        '/remove-list-success',
        isPermittedManualUpload,
        app.locals.container.cradle.removeListSuccessController.get
    );

    //system-admin-restricted-paths
    app.get(
        '/system-admin-dashboard',
        isPermittedSystemAdmin,
        app.locals.container.cradle.systemAdminDashboardController.get
    );

    app.get(
        '/blob-view-locations',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewLocationsController.get
    );
    app.get(
        '/blob-view-publications',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewPublicationsController.get
    );
    app.get(
        '/blob-view-publication',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewPublicationController.get
    );
    app.get(
        '/blob-view-publication-download',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewPublicationController.getDownload
    );
    app.post(
        '/blob-view-publication',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewPublicationController.post
    );
    app.get(
        '/blob-view-subscription-resubmit-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewSubscriptionResubmitConfirmationController.get
    );
    app.post(
        '/blob-view-subscription-resubmit-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewSubscriptionResubmitConfirmationController.post
    );
    app.get(
        '/blob-view-subscription-resubmit-confirmed',
        isPermittedSystemAdmin,
        app.locals.container.cradle.blobViewSubscriptionResubmitConfirmedController.get
    );

    app.get(
        '/bulk-create-media-accounts',
        isPermittedSystemAdmin,
        app.locals.container.cradle.bulkCreateMediaAccountsController.get
    );
    app.post(
        '/bulk-create-media-accounts',
        isPermittedSystemAdmin,
        multer(fileUploadOptions).single('bulk-account-upload'),
        fileSizeLimitErrorHandler,
        app.locals.container.cradle.bulkCreateMediaAccountsController.post
    );
    app.get(
        '/bulk-create-media-accounts-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.bulkCreateMediaAccountsConfirmationController.get
    );
    app.post(
        '/bulk-create-media-accounts-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.bulkCreateMediaAccountsConfirmationController.post
    );
    app.get(
        '/bulk-create-media-accounts-confirmed',
        isPermittedSystemAdmin,
        app.locals.container.cradle.bulkCreateMediaAccountsConfirmedController.get
    );
    app.get(
        '/reference-data-upload',
        isPermittedSystemAdmin,
        app.locals.container.cradle.referenceDataUploadController.get
    );
    app.post(
        '/reference-data-upload',
        isPermittedSystemAdmin,
        multer(fileUploadOptions).single('reference-data-upload'),
        fileSizeLimitErrorHandler,
        app.locals.container.cradle.referenceDataUploadController.post
    );
    app.get(
        '/reference-data-upload-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.referenceDataUploadSummaryController.get
    );
    app.post(
        '/reference-data-upload-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.referenceDataUploadSummaryController.post
    );
    app.get(
        '/reference-data-upload-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.referenceDataUploadConfirmationController.get
    );
    app.get(
        '/manual-reference-data-download',
        isPermittedSystemAdmin,
        app.locals.container.cradle.referenceDataDownloadController.get
    );
    app.get(
        '/manage-third-party-users',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartyUsersController.get
    );
    app.get(
        '/manage-third-party-users/view',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartyUsersViewController.get
    );
    app.get(
        '/manage-third-party-users/subscriptions',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartyUsersSubscriptionsController.get
    );
    app.post(
        '/manage-third-party-users/subscriptions',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartyUsersSubscriptionsController.post
    );
    app.get(
        '/create-third-party-user',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartyUserController.get
    );
    app.post(
        '/create-third-party-user',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartyUserController.post
    );
    app.get(
        '/create-third-party-user-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartyUserSummaryController.get
    );
    app.post(
        '/create-third-party-user-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartyUserSummaryController.post
    );
    app.get(
        '/create-third-party-user-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartyUserSuccessController.get
    );
    app.get(
        '/delete-third-party-user-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartyUserConfirmationController.get
    );
    app.post(
        '/delete-third-party-user-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartyUserConfirmationController.post
    );
    app.get(
        '/delete-third-party-user-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartyUserSuccessController.get
    );
    app.get(
        '/manage-third-party-subscribers',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscribersController.get
    );
    app.get(
        '/manage-third-party-subscribers/view',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscribersViewController.get
    );
    app.post(
        '/manage-third-party-subscribers/view',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscribersViewController.post
    );
    app.get(
        '/create-third-party-subscriber',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartySubscriberController.get
    );
    app.post(
        '/create-third-party-subscriber',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartySubscriberController.post
    );
    app.get(
        '/create-third-party-subscriber-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartySubscriberSummaryController.get
    );
    app.post(
        '/create-third-party-subscriber-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartySubscriberSummaryController.post
    );
    app.get(
        '/create-third-party-subscriber-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.createThirdPartySubscriberSuccessController.get
    );
    app.get(
        '/manage-third-party-subscriber-status',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberStatusController.get
    );
    app.post(
        '/manage-third-party-subscriber-status',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberStatusController.post
    );
    app.get(
        '/manage-third-party-subscriber-status-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberStatusSuccessController.get
    );
    app.get(
        '/delete-third-party-subscriber-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartySubscriberConfirmationController.get
    );
    app.post(
        '/delete-third-party-subscriber-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartySubscriberConfirmationController.post
    );
    app.get(
        '/delete-third-party-subscriber-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteThirdPartySubscriberSuccessController.get
    );
    app.get(
        '/manage-third-party-subscriptions',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsController.get
    );
    app.post(
        '/manage-third-party-subscriptions',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsController.post
    );
    app.get(
        '/manage-third-party-subscriptions-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsSummaryController.get
    );
    app.post(
        '/manage-third-party-subscriptions-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsSummaryController.post
    );
    app.get(
        '/manage-third-party-subscriptions-created-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsCreatedSuccessController.get
    );
    app.get(
        '/manage-third-party-subscriptions-updated-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriptionsUpdatedSuccessController.get
    );
    app.get(
        '/manage-third-party-subscriber-oauth-config',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberOauthConfigController.get
    );
    app.post(
        '/manage-third-party-subscriber-oauth-config',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberOauthConfigController.post
    );
    app.get(
        '/manage-third-party-subscriber-oauth-config-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberOauthConfigSummaryController.get
    );
    app.post(
        '/manage-third-party-subscriber-oauth-config-summary',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberOauthConfigSummaryController.post
    );
    app.get(
        '/manage-third-party-subscriber-oauth-config-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.manageThirdPartySubscriberOauthConfigSuccessController.get
    );
    app.get('/user-management', isPermittedSystemAdmin, app.locals.container.cradle.userManagementController.get);
    app.post('/user-management', isPermittedSystemAdmin, app.locals.container.cradle.userManagementController.post);

    app.get('/delete-court-reference-data', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtReferenceDataController.get(req, res)
    );
    app.post('/delete-court-reference-data', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtReferenceDataController.post(req, res)
    );
    app.get('/delete-court-reference-data-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtReferenceDataConfirmationController.get(
            req,
            res,
            'delete-court-reference-data-confirmation'
        )
    );
    app.post(
        '/delete-court-reference-data-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteCourtReferenceDataConfirmationController.post
    );
    app.get(
        '/delete-court-reference-data-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteCourtReferenceDataSuccessController.get
    );
    app.get('/delete-court-subscription-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtReferenceDataConfirmationController.get(
            req,
            res,
            'delete-court-subscription-confirmation'
        )
    );
    app.post('/delete-court-subscription-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtSubscriptionConfirmationController.post(
            req,
            res,
            'delete-court-subscription-confirmation'
        )
    );
    app.get('/delete-court-subscription-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtSubscriptionSuccessController.get(
            req,
            res,
            'delete-court-subscription-success'
        )
    );
    app.get('/delete-court-publication-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtReferenceDataConfirmationController.get(
            req,
            res,
            'delete-court-publication-confirmation'
        )
    );
    app.post('/delete-court-publication-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtSubscriptionConfirmationController.post(
            req,
            res,
            'delete-court-publication-confirmation'
        )
    );
    app.get('/delete-court-publication-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteCourtSubscriptionSuccessController.get(
            req,
            res,
            'delete-court-publication-success'
        )
    );
    app.get('/audit-log-viewer', isPermittedSystemAdmin, app.locals.container.cradle.auditLogViewerController.get);
    app.post('/audit-log-viewer', isPermittedSystemAdmin, app.locals.container.cradle.auditLogViewerController.post);
    app.get('/audit-log-details', isPermittedSystemAdmin, app.locals.container.cradle.auditLogDetailsController.get);
    app.get('/manage-user', isPermittedSystemAdmin, app.locals.container.cradle.manageUserController.get);
    app.get(
        '/delete-user-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteUserConfirmationController.get
    );
    app.post(
        '/delete-user-confirmation',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteUserConfirmationController.post
    );
    app.get(
        '/delete-user-success',
        isPermittedSystemAdmin,
        app.locals.container.cradle.deleteUserSuccessController.get
    );
    app.get('/location-metadata-search', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataSearchController.get(req, res)
    );
    app.post('/location-metadata-search', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataSearchController.post(req, res)
    );
    app.get('/location-metadata-manage', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataManageController.get(req, res)
    );
    app.post('/location-metadata-manage', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataManageController.post(req, res)
    );
    app.get('/location-metadata-create-confirmed', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataCreateConfirmedController.get(req, res)
    );
    app.get('/location-metadata-update-confirmed', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataUpdateConfirmedController.get(req, res)
    );
    app.get('/location-metadata-delete-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataDeleteConfirmationController.get(req, res)
    );
    app.post('/location-metadata-delete-confirmation', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataDeleteConfirmationController.post(req, res)
    );
    app.get('/location-metadata-delete-confirmed', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.locationMetadataDeleteConfirmedController.get(req, res)
    );
    app.get('/download-mi-report', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.downloadMiReportController.get(req, res)
    );
    app.post('/download-mi-report', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.downloadMiReportController.post(req, res)
    );
    app.get('/manage-list-types', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.manageListTypesController.get(req, res)
    );
    app.get('/edit-list-type-search-config', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editListTypeSearchConfigController.get(req, res)
    );
    app.post('/edit-list-type-search-config', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editListTypeSearchConfigController.post(req, res)
    );
    app.get('/edit-list-type-search-config-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editListTypeSearchConfigSummaryController.get(req, res)
    );
    app.post('/edit-list-type-search-config-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editListTypeSearchConfigSummaryController.post(req, res)
    );
    app.get('/edit-list-type-search-config-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editListTypeSearchConfigSuccessController.get(req, res)
    );
    app.get('/user-communication-management', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.userCommunicationManagementController.get(req, res)
    );
    app.get('/create-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationController.get(req, res)
    );
    app.post('/create-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationController.post(req, res)
    );
    app.get('/create-user-communication-jurisdiction', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationJurisdictionController.get(req, res)
    );
    app.post('/create-user-communication-jurisdiction', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationJurisdictionController.post(req, res)
    );
    app.get('/create-user-communication-role', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationRoleController.get(req, res)
    );
    app.post('/create-user-communication-role', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationRoleController.post(req, res)
    );
    app.get('/create-user-communication-provenance', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationProvenanceController.get(req, res)
    );
    app.post('/create-user-communication-provenance', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationProvenanceController.post(req, res)
    );
    app.get('/create-user-communication-venue', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationVenueController.get(req, res)
    );
    app.post('/create-user-communication-venue', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationVenueController.post(req, res)
    );
    app.get('/create-user-communication-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationSummaryController.get(req, res)
    );
    app.post('/create-user-communication-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationSummaryController.post(req, res)
    );
    app.get('/create-user-communication-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.createUserCommunicationSuccessController.get(req, res)
    );
    app.get('/edit-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationController.get(req, res)
    );
    app.post('/edit-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationController.post(req, res)
    );
    app.get('/edit-user-communication-jurisdiction', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationJurisdictionController.get(req, res)
    );
    app.post('/edit-user-communication-jurisdiction', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationJurisdictionController.post(req, res)
    );
    app.get('/edit-user-communication-role', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationRoleController.get(req, res)
    );
    app.post('/edit-user-communication-role', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationRoleController.post(req, res)
    );
    app.get('/edit-user-communication-provenance', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationProvenanceController.get(req, res)
    );
    app.post('/edit-user-communication-provenance', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationProvenanceController.post(req, res)
    );
    app.get('/edit-user-communication-venue', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationVenueController.get(req, res)
    );
    app.post('/edit-user-communication-venue', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationVenueController.post(req, res)
    );
    app.get('/edit-user-communication-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationSummaryController.get(req, res)
    );
    app.post('/edit-user-communication-summary', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationSummaryController.post(req, res)
    );
    app.get('/edit-user-communication-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.editUserCommunicationSuccessController.get(req, res)
    );
    app.get('/delete-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteUserCommunicationController.get(req, res)
    );
    app.post('/delete-user-communication', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteUserCommunicationController.post(req, res)
    );
    app.get('/delete-user-communication-success', isPermittedSystemAdmin, (req, res) =>
        app.locals.container.cradle.deleteUserCommunicationSuccessController.get(req, res)
    );

    //CFT Routes
    app.get('/cft-login', regenerateSession, keepSessionLanguage, app.locals.container.cradle.cftLoginController.get);
    app.get(
        '/cft-login/return',
        passport.authenticate('cft-idam', {
            failureRedirect: '/cft-rejected-login',
        }),
        keepSessionLanguage,
        processCftIdamSignIn
    );

    app.get('/cft-rejected-login', app.locals.container.cradle.cftRejectedLoginController.get);

    //CRIME IDAM Routes
    app.get(
        '/crime-login',
        regenerateSession,
        keepSessionLanguage,
        app.locals.container.cradle.crimeLoginController.get
    );
    app.get(
        '/crime-login/return',
        passport.authenticate('crime-idam', {
            failureRedirect: '/error',
        }),
        keepSessionLanguage,
        processCrimeIdamSignIn
    );
    app.get('/error', app.locals.container.cradle.errorController.get);

    // SSO Routes
    app.get('/sso-login', regenerateSession, keepSessionLanguage, (req, res, next) =>
        passport.authenticate('sso', { failureRedirect: '/sso-rejected-login', failureMessage: true })(req, res, next)
    );

    app.get(
        '/sso/return',
        (req, res, next) =>
            passport.authenticate('sso', { failureRedirect: '/sso-rejected-login', failureMessage: true })(
                req,
                res,
                next
            ),
        keepSessionLanguage,
        processSsoSignIn
    );

    app.get('/sso/logout', (_req, res) => {
        res.clearCookie('connect.sid');
        sessionManagement.logOut(_req, res, false);
    });

    app.get('/sso-rejected-login', app.locals.container.cradle.ssoRejectedLoginController.get);

    app.get('/info', getInfo());
    app.get('/robots.txt', function (_req, res) {
        res.type('text/plain');
        res.send('User-agent: *\nAllow: /$\nAllow: /assets/\nDisallow: /');
    });

    const healthStatusCheck = {
        callback: (err, res) => (res?.body?.status === 'UP' ? healthcheck.up() : healthcheck.down()),
    };

    const healthCheckConfig = {
        checks: {
            'cft-idam': healthcheck.web(CFT_IDAM_URL + '/health', healthStatusCheck),
            'hmcts-access': healthcheck.web(HMCTS_ACCESS_URL + '/health', healthStatusCheck),
        },
    };

    healthcheck.addTo(app, healthCheckConfig);
}
