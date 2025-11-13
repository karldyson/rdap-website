# RDAP Website


## Introduction

The code here provides an RDAP website.

It bootstraps from IANA and fetches data from the registry.

It copes with CentralNIC zones (via a hard coded array at the moment).

If RDAP isn't available, it includes code that'll fall back to basic whois.


## Usage

Place the files in a directory on your webserver.

If you want the whois functionality to work, it assumes the directory is also going to execute perl CGI.


## ToDo

* Various tidying and making the code more efficient, less duplication, etc.


## Bug Reporting

Please use the issues feature, or, of course, offer to contribute.


## Licence and Copyright

This code is Copyright (c) 2025 Karl Dyson.

All rights reserved.

See the LICENSE file for license details.


## Warranty

There's no warranty that this code is safe, secure, or fit for any purpose.

I'm not responsible if you don't read the code, check its suitability for your
use case, and wake up to find it's eaten your cat...
