<script>
(function() {
    var originalFetch = window.fetch;
    window.fetch = function() {
        var args = arguments;
        var url = args[0];
        var options = args[1];

        return originalFetch.apply(this, args).then(function(response) {
            try {
                if (response.ok && typeof url === 'string' && url.indexOf('api.framer.com/forms/') !== -1) {
                    if (options && options.body && options.body instanceof FormData) {
                        var email = options.body.get('Email');
                        var phone = options.body.get('Phone');
                        var name = options.body.get('Name');
                        var company = options.body.get('Company');

                        if (email) {
                            window.dataLayer = window.dataLayer || [];
                            window.dataLayer.push({
                                'event': 'framer_form_success',
                                'userEmail': email,
                                'userPhone': phone,
                                'userName': name,
                                'userCompany': company
                            });
                        }
                    }
                }
            } catch(e) {}
            return response;
        });
    };

    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
        var requestData = {};
        try {
            if (body instanceof FormData) {
                body.forEach(function(value, key) {
                    requestData[key] = value;
                });
            }
        } catch (e) {}

        this.addEventListener('load', function() {
            try {
                if (this.responseURL && this.responseURL.indexOf('api.framer.com/forms/') !== -1 && this.status === 200) {
                    var email = requestData['Email'];
                    if (email) {
                        window.dataLayer = window.dataLayer || [];
                        window.dataLayer.push({
                            'event': 'framer_form_success',
                            'userEmail': email,
                            'userPhone': requestData['Phone'],
                            'userName': requestData['Name'],
                            'userCompany': requestData['Company']
                        });
                    }
                }
            } catch (e) {}
        });
        origSend.apply(this, arguments);
    };
})();
</script>
